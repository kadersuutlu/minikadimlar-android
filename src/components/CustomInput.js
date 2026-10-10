// components/CustomInput.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import {
  CustomInputStyles,
  InputVariants,
} from "../constants/CustomInputStyles";
import { TextStyles } from "../constants/Typography";
import { scale } from "../utils/responsive";
import { palette } from "../constants/Colors";

// SVG Icons
import Eye from "../../assets/icons/Eye.svg";
import EyeClosed from "../../assets/icons/EyeClosed.svg";

const CustomInput = ({
  variant = "empty",
  label,
  placeholder = "",
  value,
  onChangeText,
  onBlur,
  helperText = "",
  footerLinkText,
  onFooterLinkPress,
  secureTextEntry = false,
  testID,
  style,
  containerStyle,
  inputStyle,
  labelStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = helperText && helperText.length > 0;
  const variantStyle = InputVariants[variant] || InputVariants.empty;
  const isDisabled = variantStyle.disabled || false;
  const hasValue = variant === "dolu" || variant === "rightFooter_filled";

  const containerBorderStyle = hasError
    ? { borderColor: "#D03E3E", borderWidth: 1 }
    : {};

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <View style={[CustomInputStyles.inputWrapper, style]}>
      {/* Label */}
      {label && (
        <Text
          testID={testID ? `${testID}_label` : undefined}
          style={[
            CustomInputStyles.label,
            hasError && { color: "#5E656D" },
            labelStyle,
          ]}
        >
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[variantStyle.container, containerBorderStyle, containerStyle]}
      >
        {/* Text Input */}
        <TextInput
          testID={testID}
          style={[
            CustomInputStyles.input,
            isDisabled && CustomInputStyles.inputDisabled,
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor={variantStyle.placeholderColor}
          value={hasValue ? value || "Lütfen.." : value}
          onChangeText={onChangeText}
          onFocus={(e) => {
            setIsFocused(true);
            if (props.onFocus) props.onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          editable={!isDisabled}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          textAlignVertical="center"
          includeFontPadding={false}
          {...props}
        />

        {/* Şifre Göster/Gizle İkonu */}
        {secureTextEntry && (
          <TouchableOpacity
            testID={testID ? `${testID}_visibility_icon` : undefined}
            onPress={togglePasswordVisibility}
            style={CustomInputStyles.passwordToggle}
            activeOpacity={0.7}
          >
            {isPasswordVisible ? (
              <EyeClosed
                width={scale(24)}
                height={scale(24)}
                color={palette.gray400}
              />
            ) : (
              <Eye
                width={scale(24)}
                height={scale(24)}
                color={palette.gray400}
              />
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Helper Text (Error) */}
      {helperText ? (
        <Text
          testID={testID ? `${testID}_error` : undefined}
          style={{
            ...TextStyles.labelSmallRegular,
            color: "#D03E3E",
            marginTop: 6,
          }}
        >
          {helperText}
        </Text>
      ) : null}

      {/* Footer Link */}
      {variantStyle.showFooterLink && (
        <TouchableOpacity
          onPress={onFooterLinkPress}
          testID={testID ? `${testID}_footer_link` : undefined}
        >
          <Text style={CustomInputStyles.footerLink}>
            {footerLinkText || variantStyle.footerLinkText}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CustomInput;
