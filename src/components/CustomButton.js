// components/CustomButton.js
import React from "react";
import { TouchableOpacity, Text, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  ButtonBaseStyles,
  ButtonVariants,
  ButtonHelpers,
  ButtonSizes,
  ButtonDimensions,
} from "../constants/CustomButtonStyles";

const CustomButton = ({
  title,
  onPress,
  variant = "active",
  disabled = false,
  loading = false,
  size = "medium",
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  textStyle,
  testID,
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
    const borderWidth = variantStyle.borderWidth;

    return (
      <TouchableOpacity
        testID={testID}
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        style={[
          {
            width: fullWidth ? "100%" : sizeStyle.width,
            marginBottom: ButtonDimensions.marginBottom,
          },
          style,
        ]}
        {...props}
      >
        <LinearGradient
          colors={variantStyle.borderGradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            borderRadius: sizeStyle.borderRadius,
            padding: borderWidth,
          }}
        >
          <View
            style={{
              backgroundColor: variantStyle.backgroundColor,
              borderRadius: sizeStyle.borderRadius - borderWidth,
              height: sizeStyle.height - borderWidth * 2,
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              gap: ButtonBaseStyles.container.gap,
            }}
          >
            <ButtonContent />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Off variant - normal button
  if (variant === "off") {
    return (
      <TouchableOpacity
        testID={testID}
        style={[
          containerStyle,
          {
            backgroundColor: variantStyle.backgroundColor,
            borderWidth: variantStyle.borderWidth,
            borderColor: variantStyle.borderColor,
            marginBottom: ButtonDimensions.marginBottom,
          },
          style,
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
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={{
        width: fullWidth ? "100%" : sizeStyle.width,
        marginBottom: ButtonDimensions.marginBottom,
      }}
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
