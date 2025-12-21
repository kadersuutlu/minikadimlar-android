// components/CustomRadioButton.js
import React from "react";
import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { scale, verticalScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

const CustomRadioButton = ({
  label,
  value,
  isSelected = false,
  onPress,
  variant = "male",
  icon,
  style,
  textStyle,
  disabled = false,
  ...props
}) => {
  // Gradient renkleri
  const gradientColors =
    variant === "female"
      ? palette.gradients.gradient2
      : palette.gradients.gradient1;

  // İkon rengini belirle
  const iconColor = isSelected ? "#FFFFFF" : palette.gray500;

  // İkonu renderla - tüm olası renk prop'larını geç
  const renderIcon = () => {
    if (!icon) return null;

    return React.cloneElement(icon, {
      color: iconColor,
      fill: isSelected ? "none" : "none", // İçi boş
      stroke: iconColor, // Kenarlık rengi
      strokeWidth: 1.5, // Kenarlık kalınlığı
      color: iconColor,
    });
  };

  const BORDER_WIDTH = 1.5;

  // Seçili değilse - gradient border
  if (!isSelected) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        style={[styles.touchable, style]}
        {...props}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBorder}
        >
          <View style={styles.innerContainer}>
            {icon && <View style={styles.iconWrapper}>{renderIcon()}</View>}
            <Text style={[styles.labelText, styles.labelInactive, textStyle]}>
              {label || value}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Seçili ise - gradient background
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[styles.touchable, style]}
      {...props}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.selectedContainer}
      >
        {icon && <View style={styles.iconWrapper}>{renderIcon()}</View>}
        <Text style={[styles.labelText, styles.labelActive, textStyle]}>
          {label || value}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const BORDER_WIDTH = 1.5;
const BUTTON_HEIGHT = verticalScale(46);

const styles = StyleSheet.create({
  touchable: {
    flex: 1,
  },
  gradientBorder: {
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: scale(12),
    padding: BORDER_WIDTH,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  innerContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12) - BORDER_WIDTH,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: scale(-16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", // ✅ ORTA
    gap: scale(8),
  },
  selectedContainer: {
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: scale(12),
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: scale(-16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", // ✅ ORTA
    gap: scale(8),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  iconWrapper: {
    marginRight: scale(8),
  },
  labelText: {
    ...TextStyles.h7Regular,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  labelInactive: {
    color: palette.gray500,
  },
  labelActive: {
    color: "#FFFFFF",
  },
});

export default CustomRadioButton;
