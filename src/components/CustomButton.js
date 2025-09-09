import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";

const CustomButton = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  selected = false,
  style,
  textStyle,
}) => {
  // Gradient outline buton için özel render
  if (variant === "outlineGradient") {
    return (
      <LinearGradient
        colors={["#6781F5", "#54A2FE"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradientBorderContainer, style]}
      >
        <TouchableOpacity
          style={styles.gradientOutlineButton}
          onPress={onPress}
          disabled={disabled}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.buttonText, styles.gradientOutlineText, textStyle]}
          >
            {title}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  // Gradient butonlar için özel render
  if (variant === "gradient1" || variant === "gradient2") {
    const gradientColors =
      variant === "gradient1"
        ? ["#6781F5", "#54A2FE"] // Figma'dan alınan doğru renkler
        : ["#A3C9F5", "#3B82F6"]; // İkinci gradient için

    return (
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={disabled ? ["#E5E7EB", "#E5E7EB"] : gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientButton}
        >
          <Text style={[styles.buttonText, styles.primaryText, textStyle]}>
            {title}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const getButtonStyle = () => {
    switch (variant) {
      case "primary":
        return [
          styles.button,
          styles.primaryButton,
          disabled && styles.disabledButton,
        ];
      case "secondary":
        return [
          styles.button,
          styles.secondaryButton,
          disabled && styles.disabledButton,
        ];
      case "tertiary":
        return [
          styles.button,
          styles.tertiaryButton,
          disabled && styles.disabledButton,
        ];
      case "outline":
        return [
          styles.button,
          selected ? styles.outlineSelectedButton : styles.outlineButton,
          disabled && styles.disabledButton,
        ];
      case "ghost":
        return [
          styles.button,
          styles.ghostButton,
          disabled && styles.disabledButton,
        ];
      default:
        return [styles.button, styles.primaryButton];
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "primary":
        return [styles.buttonText, styles.primaryText];
      case "secondary":
        return [styles.buttonText, styles.secondaryText];
      case "tertiary":
        return [styles.buttonText, styles.tertiaryText];
      case "outline":
        return [
          styles.buttonText,
          selected ? styles.outlineSelectedText : styles.outlineText,
        ];
      case "ghost":
        return [styles.buttonText, styles.ghostText];
      default:
        return [styles.buttonText, styles.primaryText];
    }
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[getTextStyle(), textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    overflow: "hidden",
  },

  // Gradient Border Container
  gradientBorderContainer: {
    borderRadius: 25,
    padding: 2, // Border kalınlığı
  },

  // Gradient Outline Button
  gradientOutlineButton: {
    backgroundColor: "white",
    borderRadius: 23, // Container'dan 2px küçük
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
  },

  // Gradient Button Style
  gradientButton: {
    flex: 1,
    width: "100%",
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 25,
  },

  // Primary Button - Ana mavi buton
  primaryButton: {
    backgroundColor: Colors.primary[500],
    paddingVertical: 16,
    paddingHorizontal: 24,
  },

  // Secondary Button - İkincil buton
  secondaryButton: {
    backgroundColor: Colors.secondary[500],
    paddingVertical: 16,
    paddingHorizontal: 24,
  },

  // Tertiary Button - Açık renkli buton
  tertiaryButton: {
    backgroundColor: Colors.primary[50],
    paddingVertical: 16,
    paddingHorizontal: 24,
  },

  // Outline Button - Kenarlıklı buton (normal)
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: Colors.primary[500],
    paddingVertical: 14, // Border için padding ayarı
    paddingHorizontal: 22,
  },

  // Outline Button - Seçili durum (filled)
  outlineSelectedButton: {
    backgroundColor: Colors.primary[500],
    borderWidth: 2,
    borderColor: Colors.primary[500],
    paddingVertical: 14,
    paddingHorizontal: 22,
  },

  // Ghost Button - Şeffaf buton
  ghostButton: {
    backgroundColor: "transparent",
    paddingVertical: 16,
    paddingHorizontal: 24,
  },

  // Disabled state
  disabledButton: {
    opacity: 0.5,
  },

  // Text Styles - Typography sistemi kullanarak
  buttonText: {
    ...Typography.styles.button, // Typography'den button style'ı al
    fontSize: 16,
    fontWeight: "600",
  },

  primaryText: {
    color: Colors.neutral[0], // White
  },

  secondaryText: {
    color: Colors.neutral[0], // White
  },

  tertiaryText: {
    color: Colors.primary[700], // Koyu mavi
  },

  outlineText: {
    color: Colors.primary[500],
  },

  outlineSelectedText: {
    color: Colors.neutral[0], // White
  },

  ghostText: {
    color: Colors.primary[500],
  },

  gradientOutlineText: {
    color: Colors.primary[500],
  },
});

export default CustomButton;
