// utils/platformStyles.js
import { Platform } from "react-native";
import { scale, verticalScale } from "./responsive";

// Shadow helper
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
        height: Math.max(1, elevation / 2.5),
      },
      shadowOpacity: Math.min(shadowOpacity, 0.4),
      shadowRadius: elevation * 0.8,
    };
  }

  return {
    elevation,
    ...(Platform.Version >= 28 && { shadowColor }),
  };
};

// Border radius helper
export const getBorderRadius = (radius) => {
  const maxRadius = Platform.OS === "android" ? 30 : 50;
  return Math.min(scale(radius), scale(maxRadius));
};

// Platform'a özel input style
export const getTextInputStyle = () => {
  return Platform.select({
    ios: {
      paddingVertical: verticalScale(12),
      paddingHorizontal: scale(16),
    },
    android: {
      paddingVertical: verticalScale(8),
      paddingHorizontal: scale(14),
      borderBottomWidth: 0,
      textAlignVertical: "center",
    },
  });
};

// HitSlop
export const getHitSlop = (value = 10) => {
  const scaledValue = scale(value);
  return {
    top: scaledValue,
    bottom: scaledValue,
    left: scaledValue,
    right: scaledValue,
  };
};
