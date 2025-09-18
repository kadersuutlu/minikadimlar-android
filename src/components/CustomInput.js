import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Colors } from "../constants/Colors";
import EyeIcon from "../../assets/icons/Eye.svg"; // Açık göz
import EyeClosedIcon from "../../assets/icons/Noncategorized.svg"; // Kapalı göz
import { Typography } from "../constants/Typography";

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
  labelStyle,
  errorTextStyle,
  showPasswordToggle = false,
  required = false,
  onBlur,
  disableErrorBorder = false,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const getBorderColor = () => {
    if (!disableErrorBorder && errorMessage && errorMessage.trim())
      return Colors.status.error;
    if (isFocused) return Colors.neutral[300];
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
            { marginBottom: 4 },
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
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 50,
  },

  input: {
    flex: 1,
    paddingVertical: 12,
  },

  inputWithLeftIcon: {
    paddingLeft: 12,
  },

  inputWithRightIcon: {
    paddingRight: 12,
  },

  multilineInput: {
    paddingVertical: 16,
    textAlignVertical: "top",
  },

  leftIconContainer: {
    marginRight: 12,
  },

  rightIconContainer: {
    marginLeft: 12,
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  // eyeIcon stilini kaldırdık - artık gerek yok

  errorText: {
    marginTop: 4,
    marginLeft: 4,
  },
});

export default CustomInput;
