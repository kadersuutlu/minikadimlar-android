// components/CustomRadioButton.js
import React from "react";
import { TouchableOpacity, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import ChevronDown from "../../assets/icons/ArrowDown.svg";
import ChevronUp from "../../assets/icons/ArrowUp.svg";
import {
  RadioButtonBaseStyles,
  RadioButtonHelpers,
  RadioButtonDimensions,
} from "../constants/CustomRadioButtonStyles";

const CustomRadioButton = ({
  label,
  value,
  isSelected = false,
  onPress,
  variant = "male", // male, female
  icon,
  iconName = variant === "female" ? "ChevronDown" : "ChevronUp", // Material Icons örnek
  style,
  textStyle,
  disabled = false,
  ...props
}) => {
  const variantStyle = RadioButtonHelpers.getVariantStyle(variant, isSelected);
  const buttonTextStyle = RadioButtonHelpers.getTextStyle(isSelected);
  const iconStyle = RadioButtonHelpers.getIconStyle(isSelected);

  // Button içeriği
  const ButtonContent = () => (
    <>
      {/* İkon */}
      {icon ? (
        icon
      ) : (
        <Icon
          name={iconName}
          size={RadioButtonBaseStyles.icon.size}
          color={iconStyle.color}
        />
      )}

      {/* Text */}
      <Text style={[...buttonTextStyle, textStyle]}>{label || value}</Text>
    </>
  );

  // Seçili değilse - gradient border
  if (!isSelected) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        style={[{ position: "relative" }, style]}
        {...props}
      >
        {/* Gradient border background */}
        <LinearGradient
          colors={variantStyle.borderGradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            RadioButtonBaseStyles.container,
            RadioButtonBaseStyles.shadow,
            { position: "absolute" },
          ]}
        />

        {/* White inner content */}
        <View
          style={[
            RadioButtonBaseStyles.container,
            RadioButtonBaseStyles.shadow,
            {
              backgroundColor: variantStyle.backgroundColor,
              margin: RadioButtonDimensions.borderWidth,
              width:
                RadioButtonDimensions.width -
                RadioButtonDimensions.borderWidth * 2,
              height:
                RadioButtonDimensions.height -
                RadioButtonDimensions.borderWidth * 2,
            },
          ]}
        >
          <ButtonContent />
        </View>
      </TouchableOpacity>
    );
  }

  // Seçili ise - gradient background
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={style}
      {...props}
    >
      <LinearGradient
        colors={variantStyle.backgroundGradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[RadioButtonBaseStyles.container, RadioButtonBaseStyles.shadow]}
      >
        <ButtonContent />
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default CustomRadioButton;
