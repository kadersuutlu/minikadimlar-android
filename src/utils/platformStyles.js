// utils/platformStyles.js
import { Platform, StyleSheet } from "react-native";
import { scale, verticalScale } from "./responsive"; // Eklenmeli

// Shadow helper - responsive değerlerle güncellenmeli
export const createShadow = (
  elevation = 5,
  shadowColor = "#000",
  opacity = null
) => {
  if (Platform.OS === "ios") {
    const shadowOpacity = opacity || 0.1 + elevation / 50;

    return {
      shadowColor,
      shadowOffset: {
        width: 0,
        height: verticalScale(Math.max(1, elevation / 2.5)), // verticalScale eklendi
      },
      shadowOpacity: Math.min(shadowOpacity, 0.4),
      shadowRadius: scale(elevation * 0.8), // scale eklendi
    };
  }

  return {
    elevation,
    ...(Platform.Version >= 28 && {
      shadowColor,
    }),
  };
};

// Border radius helper - responsive değerlerle
export const getBorderRadius = (radius) => {
  const scaledRadius = scale(radius); // scale eklendi

  if (Platform.OS === "android" && scaledRadius > scale(30)) {
    return scale(30);
  }
  return scaledRadius;
};

// Platform'a özel input style - responsive değerlerle
export const getTextInputStyle = () => {
  return Platform.select({
    ios: {
      paddingVertical: verticalScale(12), // verticalScale eklendi
      paddingHorizontal: scale(16), // scale eklendi
    },
    android: {
      paddingVertical: verticalScale(8),
      paddingHorizontal: scale(14),
      borderBottomWidth: 0,
      textAlignVertical: "center",
    },
  });
};

// HitSlop - responsive değerlerle
export const getHitSlop = (value = 10) => {
  const scaledValue = scale(value); // scale eklendi
  return {
    top: scaledValue,
    bottom: scaledValue,
    left: scaledValue,
    right: scaledValue,
  };
};
