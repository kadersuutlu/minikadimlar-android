// components/CustomInput.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import {
  CustomInputStyles,
  InputVariants,

} from "../constants/CustomInputStyles";
// import Icon from 'react-native-vector-icons/MaterialIcons';

const CustomInput = ({
  // Varyant seçimi
  variant = "empty", // empty, dolu, rightFooter, rightFooter_filled, error, variant6

  // Temel props
  label,
  placeholder = "Input",
  value,
  onChangeText,

  // Opsiyonel metinler
  helperText = "Lütfen..",
  footerLinkText,
  onFooterLinkPress,

  // İkonlar (varyanta göre gösterilir)
  leftIconName = "person-outline",
  rightIconName = "lock-outline",

  // Özelleştirme
  style,
  containerStyle,
  inputStyle,
  labelStyle,

  ...props
}) => {
  // Seçili varyant
  const variantStyle = InputVariants[variant] || InputVariants.empty;

  // Otomatik ayarlamalar
  const isDisabled = variantStyle.disabled || false;
  const hasValue = variant === "dolu" || variant === "rightFooter_filled";
  const showError = variant === "error";

  return (
    <View style={[CustomInputStyles.inputWrapper, style]}>
      {/* Label */}
      {label && (
        <Text style={[CustomInputStyles.label, labelStyle]}>{label}</Text>
      )}

      {/* Input Container */}
      <View style={[variantStyle.container, containerStyle]}>
        {/* Sol İkon */}
        {variantStyle.showLeftIcon && (
          <View style={CustomInputStyles.leftIcon}>
            {/* <Icon 
              name={leftIconName} 
              size={CustomInputStyles.icon.size} 
              color={CustomInputStyles.icon.color} 
            /> */}
            <Text>👤</Text>
          </View>
        )}
        {/* ➤ REAL PLACEHOLDER yerine kendi styled placeholder'ımız */}
        {!value && variantStyle.placeHolderTextStyle && (
          <Text
            style={[
              variantStyle.placeHolderTextStyle,
              {
                color: variantStyle.placeholderColor,
                position: "absolute",
                left: 12,
                top: 12,
                zIndex: 10,
              },
            ]}
          >
            {placeholder}
          </Text>
        )}

        {/* Text Input */}
        <TextInput
          style={[
            CustomInputStyles.input,
            isDisabled && CustomInputStyles.inputDisabled,
            inputStyle,
          ]}
          placeholder={null}
          value={hasValue ? value || "Lütfen.." : value}
          onChangeText={onChangeText}
          editable={!isDisabled}
          {...props}
        />

        {/* Sağ İkon */}
        {variantStyle.showRightIcon && (
          <TouchableOpacity style={CustomInputStyles.rightIcon}>
            {/* <Icon 
              name={rightIconName} 
              size={CustomInputStyles.icon.size} 
              color={CustomInputStyles.icon.color} 
            /> */}
            <Text>🔒</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Helper Text (Error varyantında) */}
      {variantStyle.showHelperText && (
        <Text
          style={[
            CustomInputStyles.helperText,
            { color: variantStyle.helperTextColor || "#757575" },
          ]}
        >
          {helperText}
        </Text>
      )}

      {/* Footer Link (RightFooter varyantlarında) */}
      {variantStyle.showFooterLink && (
        <TouchableOpacity onPress={onFooterLinkPress}>
          <Text style={CustomInputStyles.footerLink}>
            {footerLinkText || variantStyle.footerLinkText}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CustomInput;
