// utils/platformStyles.js
import { Platform, StyleSheet } from "react-native";

export const platformSelect = (ios, android) => {
  return Platform.select({
    ios,
    android,
  });
};

export const createPlatformStyles = (
  commonStyles,
  iosStyles = {},
  androidStyles = {}
) => {
  return StyleSheet.create({
    ...commonStyles,
    ...Platform.select({
      ios: iosStyles,
      android: androidStyles,
      default: {},
    }),
  });
};

// Shadow helper - iOS ve Android için optimize edilmiş
export const createShadow = (
  elevation = 5,
  shadowColor = "#000",
  opacity = null
) => {
  if (Platform.OS === "ios") {
    // iOS için daha detaylı shadow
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

  // Android için elevation ve ek stil
  return {
    elevation,
    // Android 9+ için ek shadow desteği
    ...(Platform.Version >= 28 && {
      shadowColor,
    }),
  };
};

// Gelişmiş shadow preset'leri
export const shadowPresets = {
  none: createShadow(0),

  small: createShadow(2, "#000", 0.08),

  medium: createShadow(5, "#000", 0.12),

  large: createShadow(10, "#000", 0.15),

  xlarge: createShadow(20, "#000", 0.2),

  // Renkli shadow örnekleri
  primary: createShadow(8, "#007AFF", 0.25),

  success: createShadow(8, "#34C759", 0.25),

  danger: createShadow(8, "#FF3B30", 0.25),

  // Card için özel shadow
  card: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    android: {
      elevation: 4,
    },
  }),

  // Modal için shadow
  modal: Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    android: {
      elevation: 24,
    },
  }),
};

// Platform'a özel border radius helper
export const getBorderRadius = (radius) => {
  // Android'de büyük radius değerleri sorun çıkarabilir
  if (Platform.OS === "android" && radius > 30) {
    return Math.min(radius, 30);
  }
  return radius;
};

// Platform'a özel font weight
export const getFontWeight = (weight) => {
  if (Platform.OS === "android") {
    // Android'de font weight değerleri
    const androidWeights = {
      thin: "100",
      light: "300",
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
      heavy: "900",
    };
    return androidWeights[weight] || weight;
  }

  // iOS için string weight değerleri de çalışır
  return weight;
};

// Platform'a özel animasyon config
export const getAnimationConfig = (duration = 300) => {
  return Platform.select({
    ios: {
      duration,
      useNativeDriver: true,
      // iOS için spring animasyon
      tension: 40,
      friction: 7,
    },
    android: {
      duration: duration * 0.8, // Android'de daha hızlı
      useNativeDriver: true,
      // Android için daha sert animasyon
      tension: 50,
      friction: 9,
    },
  });
};

// Keyboard avoiding view config
export const getKeyboardAvoidingViewBehavior = () => {
  return Platform.OS === "ios" ? "padding" : "height";
};

// Status bar style helper
export const getStatusBarStyle = (isDarkMode = false) => {
  if (Platform.OS === "ios") {
    return isDarkMode ? "light-content" : "dark-content";
  }

  // Android için
  return isDarkMode ? "light-content" : "dark-content";
};

// Platform'a özel hitSlop
export const getHitSlop = (value = 10) => {
  return {
    top: value,
    bottom: value,
    left: value,
    right: value,
  };
};

// Platform'a özel input style
export const getTextInputStyle = () => {
  return Platform.select({
    ios: {
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    android: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      // Android'de default underline'ı kaldır
      borderBottomWidth: 0,
      textAlignVertical: "center",
    },
  });
};
