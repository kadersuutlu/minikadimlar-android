// constants/CustomRadioButtonStyles.js
import { scale, verticalScale, fontScale } from "../utils/responsive";
import { palette } from "./Colors";
import { TextStyles } from "./Typography";

// Radio button boyutları
export const RadioButtonDimensions = {
  width: scale(164),
  height: verticalScale(40),
  paddingHorizontal: scale(16),
  paddingVertical: verticalScale(14),
  borderRadius: scale(12),
  gap: 0,
  borderWidth: scale(1),
  iconSize: scale(24),
};

// Ortak stiller
export const RadioButtonBaseStyles = {
  container: {
    width: RadioButtonDimensions.width,
    height: RadioButtonDimensions.height,
    paddingHorizontal: RadioButtonDimensions.paddingHorizontal,
    paddingVertical: RadioButtonDimensions.paddingVertical,
    borderRadius: RadioButtonDimensions.borderRadius,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: RadioButtonDimensions.gap,
  },

  text: {
    ...TextStyles.h7Regular,
    textAlign: "center",
    marginLeft: scale(8),
  },

  textInactive: {
    color: palette.gray500,
  },

  textActive: {
    color: palette.white,
  },

  icon: {
    size: RadioButtonDimensions.iconSize,
  },

  iconInactive: {
    color: palette.gray500,
  },

  iconActive: {
    color: palette.white,
  },

  label: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },

  groupContainer: {
    flexDirection: "row",
    gap: scale(15),
  },
  // sorun var mı bak
  fieldContainer: {
    marginBottom: verticalScale(16),
  },

  // Shadow stili (iOS ve Android için)
  shadow: {
    // iOS
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: scale(4),
    },
    shadowOpacity: 0.1,
    shadowRadius: scale(8),
    // Android
    elevation: 4,
  },
};

// Radio button varyantları
export const RadioButtonVariants = {
  // Kız butonu için (pembe gradient)
  female: {
    inactive: {
      borderGradientColors: palette.gradients.gradient2,
      backgroundColor: palette.white,
      textColor: palette.gray500,
      iconColor: palette.gray500,
    },
    active: {
      backgroundGradientColors: palette.gradients.gradient2,
      borderGradientColors: palette.gradients.gradient2,
      textColor: palette.white,
      iconColor: palette.white,
    },
  },

  // Erkek butonu için (mavi gradient)
  male: {
    inactive: {
      borderGradientColors: palette.gradients.gradient1,
      backgroundColor: palette.white,
      textColor: palette.gray500,
      iconColor: palette.gray500,
    },
    active: {
      backgroundGradientColors: palette.gradients.gradient1,
      borderGradientColors: palette.gradients.gradient1,
      textColor: palette.white,
      iconColor: palette.white,
    },
  },
};

// Yardımcı fonksiyonlar
export const RadioButtonHelpers = {
  getVariantStyle: (variant = "male", isSelected = false) => {
    const variantStyle =
      RadioButtonVariants[variant] || RadioButtonVariants.male;
    return isSelected ? variantStyle.active : variantStyle.inactive;
  },

  getTextStyle: (isSelected = false) => {
    return [
      RadioButtonBaseStyles.text,
      isSelected
        ? RadioButtonBaseStyles.textActive
        : RadioButtonBaseStyles.textInactive,
    ];
  },

  getIconStyle: (isSelected = false) => {
    return isSelected
      ? RadioButtonBaseStyles.iconActive
      : RadioButtonBaseStyles.iconInactive;
  },
};
