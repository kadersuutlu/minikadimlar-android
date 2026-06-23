// components/CustomRadioButton.js
import React from "react";
import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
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
  showShadow = true,
  testID,
  ...props
}) => {
  // Gradient renkleri - variant'a göre
  const gradientColors =
    variant === "female"
      ? palette.gradients.gradient2
      : palette.gradients.gradient1;

  // İkonu renderla
  const renderIcon = () => {
    if (!icon) return null;

    // Seçili ise beyaz, değilse gray500
    const currentIconColor = isSelected ? "#FFFFFF" : palette.gray500;

    return React.cloneElement(icon, {
      color: currentIconColor,
      fill: "none",
      stroke: currentIconColor,
      strokeWidth: 1.5,
    });
  };

  // Seçili DEĞİLSE - gradient border ile beyaz içerik
  if (!isSelected) {
    return (
      <TouchableOpacity
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        style={[styles.touchable, style]}
        {...props}
      >
        <View
          style={[
            styles.unselectedContainer,
            !showShadow && styles.withoutShadow,
          ]}
        >
          {/* Gradient Border */}
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientBorderWrapper}
          >
            <View style={styles.innerWhiteContainer}>
              <View style={styles.contentRow}>
                {icon && <View style={styles.iconWrapper}>{renderIcon()}</View>}
                <Text
                  style={[styles.labelText, styles.labelInactive, textStyle]}
                >
                  {label || value}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  }

  // Seçili İSE - gradient background
  return (
    <TouchableOpacity
      testID={testID}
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
        style={[
          styles.selectedContainer,
          !showShadow && styles.withoutShadow,
        ]}
      >
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconWrapper}>{renderIcon()}</View>}
          <Text style={[styles.labelText, styles.labelActive, textStyle]}>
            {label || value}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const BORDER_WIDTH = 1.5;
const BUTTON_HEIGHT = verticalScale(44);
const BORDER_RADIUS = scale(12);

const styles = StyleSheet.create({
  touchable: {
    flex: 1,
  },
  // Seçili olmayan durum
  unselectedContainer: {
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: BORDER_RADIUS,
    overflow: "hidden",
    // Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  gradientBorderWrapper: {
    flex: 1,
    borderRadius: BORDER_RADIUS,
    padding: BORDER_WIDTH,
  },
  innerWhiteContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: BORDER_RADIUS - BORDER_WIDTH,
    justifyContent: "center",
    alignItems: "center",
  },
  // Seçili durum
  selectedContainer: {
    width: "100%",
    height: BUTTON_HEIGHT,
    borderRadius: BORDER_RADIUS,
    justifyContent: "center",
    alignItems: "center",
    // Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  withoutShadow: {
    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  // Ortak içerik
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
