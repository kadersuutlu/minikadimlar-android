import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Colors } from "../constants/Colors";
import EyeIcon from "../../assets/icons/Eye.svg"; // Açık göz
import EyeClosedIcon from "../../assets/icons/Noncategorized.svg"; // Kapalı göz
import { Typography } from "../constants/Typography";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const CustomInput = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "sentences",
  editable = true,
  multiline = false,
  numberOfLines = 1,
  errorMessage,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
  inputContainerStyle, // Eklenen prop
  textStyle, // Eklenen prop
  labelStyle,
  errorTextStyle,
  showPasswordToggle = false,
  required = false,
  onBlur,
  disableErrorBorder = false,
  focusedBorderColor, // Eklenen prop
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const getBorderColor = () => {
    // Eğer inputContainerStyle'da borderColor varsa onu kullan
    if (inputContainerStyle?.borderColor) {
      return inputContainerStyle.borderColor;
    }

    // Error durumu
    if (!disableErrorBorder && errorMessage && errorMessage.trim())
      return Colors.status.error;

    // Focus durumu - focusedBorderColor prop'u varsa onu kullan
    if (isFocused) {
      return focusedBorderColor || Colors.neutral[300];
    }

    return Colors.neutral[200];
  };

  const getBackgroundColor = () => {
    if (!editable) return Colors.neutral[50];
    return Colors.background.primary;
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      {label && (
        <Text
          style={[
            Typography.styles.labelMediumMedium,
            labelStyle,
            { marginBottom: verticalScale(4) }, // Responsive 4 birim
          ]}
        >
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: getBackgroundColor(),
          },
          inputContainerStyle, // inputContainerStyle'ı en sona ekle
        ]}
      >
        {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}

        <TextInput
          style={[
            styles.input,
            inputStyle,
            Typography.styles.bodyLargeRegular,
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || showPasswordToggle) && styles.inputWithRightIcon,
            multiline && styles.multilineInput,
            textStyle, // textStyle prop'unu ekle
          ]}
          placeholder={placeholder}
          placeholderTextColor={Typography.styles.bodyMediumRegular.color}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur && onBlur(e);
          }}
          {...props}
        />

        {(rightIcon || showPasswordToggle) && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={
              showPasswordToggle ? togglePasswordVisibility : onRightIconPress
            }
            activeOpacity={0.7}
          >
            {showPasswordToggle ? (
              // SVG komponenti direkt kullanıyoruz - Image wrapper'ı yok
              isPasswordVisible ? (
                <EyeClosedIcon
                  width={24}
                  height={24}
                  fill={Colors.neutral[400]}
                />
              ) : (
                <EyeIcon width={24} height={24} fill={Colors.neutral[400]} />
              )
            ) : (
              rightIcon
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Error Message */}
      {errorMessage && (
        <Text
          style={[
            Typography.styles.errorText,
            errorTextStyle,
            styles.errorText,
          ]}
        >
          {errorMessage}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
  },

  required: {
    color: "#5E656D",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16), // Geri eklendi
    minHeight: verticalScale(44),
  },

  input: {
    flex: 1,
    paddingVertical: verticalScale(8), // Üstten-alttan 8
  },

  inputWithLeftIcon: {
    paddingLeft: 0, // Left icon varsa extra padding kaldır
  },

  inputWithRightIcon: {
    paddingRight: 0, // Right icon varsa extra padding kaldır
  },

  multilineInput: {
    paddingVertical: verticalScale(16),
    textAlignVertical: "top",
  },

  leftIconContainer: {
    marginRight: moderateScale(12),
  },

  rightIconContainer: {
    marginLeft: moderateScale(12),
    padding: moderateScale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  errorText: {
    marginTop: verticalScale(4),
    marginLeft: moderateScale(4),
  },
});

export default CustomInput;
