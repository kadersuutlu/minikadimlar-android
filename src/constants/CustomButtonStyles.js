// constants/CustomButtonStyles.js
import {
  scale,
  verticalScale,
  fontScale,
  deviceSize,
} from "../utils/responsive";
import { palette } from "./Colors";
import { TextStyles } from "./Typography";

// Responsive margin
const getButtonMargin = () => {
  switch (deviceSize) {
    case "small":
    case "xs":
      return verticalScale(-2);
    case "medium":
      return verticalScale(-8);
    default:
      return verticalScale(-12);
  }
};
// Buton boyutları
export const ButtonDimensions = {
  width: scale(343),
  height: Math.min(verticalScale(48), 52),
  paddingHorizontal: scale(10),
  paddingVertical: 0,
  borderRadius: scale(24),
  gap: scale(10),
  marginBottom: 0,
};

// Ortak buton stilleri
export const ButtonBaseStyles = {
  container: {
    width: ButtonDimensions.width,
    height: ButtonDimensions.height,
    paddingHorizontal: ButtonDimensions.paddingHorizontal,
    paddingVertical: ButtonDimensions.paddingVertical,
    borderRadius: ButtonDimensions.borderRadius,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: ButtonDimensions.gap,
  },

  text: {
    ...TextStyles.h6Medium,
    textAlign: "center",
  },

  // Varsayılan text rengi
  textWhite: {
    color: palette.white,
  },

  textGray: {
    color: palette.gray500,
  },
};

// Buton varyantları
export const ButtonVariants = {
  // Disabled button
  disabled: {
    gradientColors: ["#A3B2F5", "#A3C9F5"],
    gradientStart: { x: 0, y: 0 },
    gradientEnd: { x: 1, y: 0 },
    textColor: palette.white,
    borderWidth: 0,
  },

  // Active button (varsayılan)
  active: {
    gradientColors: ["#6781F5", "#54A2FE"],
    gradientStart: { x: 0, y: 0 },
    gradientEnd: { x: 1, y: 0 },
    textColor: palette.white,
    borderWidth: 0,
  },

  // Variant5 - Pressed state
  variant5: {
    gradientColors: ["#5370F4", "#3E96FE"],
    gradientStart: { x: 0, y: 0 },
    gradientEnd: { x: 1, y: 0 },
    textColor: palette.white,
    borderWidth: 0,
  },

  // Off button - beyaz arka plan
  off: {
    backgroundColor: palette.white,
    textColor: palette.gray500,
    borderColor: palette.gray400,
    borderWidth: scale(0.5),
    gradientColors: null,
  },

  // Variant4 - beyaz arka plan, gradient text ve border
  variant4: {
    backgroundColor: palette.white,
    textGradientColors: ["#6781F5", "#54A2FE"],
    borderGradientColors: ["#6781F5", "#54A2FE"],
    borderWidth: scale(0.5),
    gradientColors: null,
  },
};

// Yardımcı fonksiyonlar
export const ButtonHelpers = {
  getVariantStyle: (variant = "active", disabled = false) => {
    if (disabled) {
      return ButtonVariants.disabled;
    }
    return ButtonVariants[variant] || ButtonVariants.active;
  },

  getTextStyle: (variant = "active", disabled = false) => {
    const variantStyle = ButtonHelpers.getVariantStyle(variant, disabled);

    if (variant === "off") {
      return [ButtonBaseStyles.text, ButtonBaseStyles.textGray];
    }

    if (variant === "variant4") {
      // Gradient text için özel durum
      return [ButtonBaseStyles.text];
    }

    return [ButtonBaseStyles.text, ButtonBaseStyles.textWhite];
  },
};

// Boyut varyasyonları (opsiyonel - ileride kullanılabilir)
export const ButtonSizes = {
  small: {
    width: scale(280),
    height: Math.min(verticalScale(40), 44), // ← Maximum 44px
    paddingHorizontal: scale(8),
    paddingVertical: 0,
    borderRadius: scale(20),
  },
  medium: {
    width: scale(343),
    height: Math.min(verticalScale(48), 52),
    paddingHorizontal: scale(10),
    paddingVertical: 0,
    borderRadius: scale(24),
  },
  large: {
    width: scale(343),
    height: Math.min(verticalScale(56), 60),
    paddingHorizontal: scale(12),
    paddingVertical: 0,
    borderRadius: scale(28),
  },
};
