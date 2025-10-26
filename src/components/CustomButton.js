import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";

const CustomButton = ({
  title,
  onPress,
  variant = "active",
  disabled = false,
  style,
  textStyle,
  icon, // Yeni prop
  iconPosition = "left",
}) => {
  // Gradientli butonlar (desible, active, variant5)
  if (variant === "desible" || variant === "active" || variant === "variant5") {
    let gradientColors;

    if (variant === "desible") {
      gradientColors = ["#A3B2F5", "#A3C9F5"]; // Açık renk disabled
    } else if (variant === "active") {
      gradientColors = ["#6781F5", "#54A2FE"]; // Aktif
    } else if (variant === "variant5") {
      gradientColors = ["#5370F4", "#3E96FE"]; // Koyu mavi
    }

    return (
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientButton}
        >
          <Text style={[styles.buttonText, styles.gradientText, textStyle]}>
            {title}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Normal beyaz butonlar (off, variant4)
  const getButtonStyle = () => {
    switch (variant) {
      case "off":
        return [styles.button, styles.offButton];
      case "variant4":
        return [styles.button, styles.variant4Button];
      default:
        return [styles.button];
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "off":
        return [styles.buttonText, styles.offText];
      case "variant4":
        return [styles.buttonText, styles.variant4Text];
      default:
        return [styles.buttonText];
    }
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <View style={styles.buttonContentWithIcon}>
        {icon && iconPosition === "left" && (
          <View style={styles.iconLeft}>{icon}</View>
        )}
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        {icon && iconPosition === "right" && (
          <View style={styles.iconRight}>{icon}</View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 24, // 28'den 24'e (Figma'da border radius 24)
    alignItems: "center",
    justifyContent: "center",
    height: 48, // minHeight yerine sabit height 48px
    overflow: "hidden",
  },

  gradientButton: {
    width: "100%",
    height: 48, // Sabit yükseklik
    paddingHorizontal: 10, // Figma'da horizontal padding 10px
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    flexDirection: "row",
  },
  buttonContentWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  iconLeft: {
    marginRight: 10,
  },

  iconRight: {
    marginLeft: 10,
  },

  offButton: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 10, // Consistent padding
  },

  variant4Button: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 10, // Consistent padding
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },

  gradientText: {
    color: "white",
  },

  offText: {
    color: Colors.neutral[500],
  },

  variant4Text: {
    color: "#6781F5",
  },
});

export default CustomButton;
