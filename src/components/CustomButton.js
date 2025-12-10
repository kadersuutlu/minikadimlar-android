// components/CustomButton.js
import React from "react";
import { TouchableOpacity, Text, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, {
  Rect,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from "react-native-svg";
import {
  ButtonBaseStyles,
  ButtonVariants,
  ButtonHelpers,
  ButtonSizes,
} from "../constants/CustomButtonStyles";

const CustomButton = ({
  title,
  onPress,
  variant = "active", // active, disabled, variant5, off, variant4
  disabled = false,
  loading = false,
  size = "medium", // small, medium, large
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  textStyle,
  ...props
}) => {
  const variantStyle = ButtonHelpers.getVariantStyle(variant, disabled);
  const sizeStyle = ButtonSizes[size] || ButtonSizes.medium;

  // Container stili
  const containerStyle = [
    ButtonBaseStyles.container,
    fullWidth ? { width: "100%" } : { width: sizeStyle.width },
    {
      height: sizeStyle.height,
      paddingHorizontal: sizeStyle.paddingHorizontal,
      paddingVertical: sizeStyle.paddingVertical,
      borderRadius: sizeStyle.borderRadius,
    },
    style,
  ];

  // Text stili
  const buttonTextStyle = [
    ...ButtonHelpers.getTextStyle(variant, disabled),
    textStyle,
  ];

  // Gradient text için component
  const GradientText = ({ children, colors }) => (
    <MaskedView
      maskElement={
        <Text
          style={[ButtonBaseStyles.text, { backgroundColor: "transparent" }]}
        >
          {children}
        </Text>
      }
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[ButtonBaseStyles.text, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );

  // Button içeriği
  const ButtonContent = () => (
    <>
      {leftIcon && !loading && leftIcon}

      {loading ? (
        <ActivityIndicator
          color={variant === "off" ? variantStyle.textColor : "#FFFFFF"}
          size="small"
        />
      ) : (
        <>
          {variant === "variant4" && variantStyle.textGradientColors ? (
            <GradientText colors={variantStyle.textGradientColors}>
              {title}
            </GradientText>
          ) : (
            <Text style={buttonTextStyle}>{title}</Text>
          )}
        </>
      )}

      {rightIcon && !loading && rightIcon}
    </>
  );

  // Gradient border için wrapper (variant4)
  if (variant === "variant4" && variantStyle.borderGradientColors) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        style={{ width: fullWidth ? "100%" : sizeStyle.width }}
        {...props}
      >
        <View style={{ position: "relative" }}>
          {/* Gradient border background */}
          <LinearGradient
            colors={variantStyle.borderGradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[containerStyle, { position: "absolute" }]}
          />

          {/* White inner content */}
          <View
            style={[
              containerStyle,
              {
                backgroundColor: variantStyle.backgroundColor,
                margin: variantStyle.borderWidth,
                width: sizeStyle.width - variantStyle.borderWidth * 2,
                height: sizeStyle.height - variantStyle.borderWidth * 2,
              },
            ]}
          >
            <ButtonContent />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Off variant - normal button
  if (variant === "off") {
    return (
      <TouchableOpacity
        style={[
          containerStyle,
          {
            backgroundColor: variantStyle.backgroundColor,
            borderWidth: variantStyle.borderWidth,
            borderColor: variantStyle.borderColor,
          },
        ]}
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        {...props}
      >
        <ButtonContent />
      </TouchableOpacity>
    );
  }

  // Gradient background buttons (active, disabled, variant5)
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={{ width: fullWidth ? "100%" : sizeStyle.width }}
      {...props}
    >
      <LinearGradient
        colors={variantStyle.gradientColors}
        start={variantStyle.gradientStart}
        end={variantStyle.gradientEnd}
        style={containerStyle}
      >
        <ButtonContent />
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default CustomButton;
