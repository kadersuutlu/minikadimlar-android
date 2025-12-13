// constants/CustomCheckboxStyles.js
import { scale, verticalScale, fontScale } from "../utils/responsive";
import { palette } from "../constants/Colors"; // palette'i export etmeniz gerekecek
import { FontFamily, FontSize } from "../constants/Typography";

// Checkbox boyutları
export const CheckboxSizes = {
  small: {
    size: scale(20),
    iconScale: 0.8,
    fontSize: FontSize.xs,
  },
  medium: {
    size: scale(22),
    iconScale: 1,
    fontSize: FontSize.sm,
  },
  large: {
    size: scale(24),
    iconScale: 1.2,
    fontSize: FontSize.md,
  },
};

// Checkbox varyantları
export const CheckboxVariants = {
  // Checked with gradient
  checkedGradient: {
    gradientColors: palette.gradients.gradient2,
    checkColor: palette.white,
    borderWidth: 0,
  },
  // Checked solid color
  checkedSolid: {
    backgroundColor: palette.blue500,
    checkColor: palette.white,
    borderWidth: 1,
  },
  // Unchecked with gradient border
  uncheckedGradient: {
    gradientColors: palette.gradients.gradient2,
    borderWidth: scale(1.5),
    backgroundColor: "transparent",
  },
  // Unchecked with solid border
  uncheckedSolid: {
    borderColor: palette.gray300,
    borderWidth: scale(1.5),
    backgroundColor: "transparent",
  },
  // Disabled checked
  disabledChecked: {
    backgroundColor: palette.gray200,
    checkColor: palette.white,
    borderWidth: 0,
  },
  // Disabled unchecked
  disabledUnchecked: {
    borderColor: palette.gray200,
    borderWidth: scale(1.5),
    backgroundColor: "transparent",
  },
};

// Checkbox stilleri
export const CustomCheckboxStyles = {
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: verticalScale(6),
    paddingRight: scale(8),
  },

  checkboxWrapper: {
    paddingTop: verticalScale(1),
  },

  labelComponentContainer: {
    marginLeft: scale(8),
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
  },

  //labelStillerine bak tekrardan
  // Label stilleri
  label: {
    base: {
      flex: 1,
      fontFamily: FontFamily.regular,
      color: palette.gray400,
      lineHeight: verticalScale(20),
    },
    small: {
      fontSize: FontSize.xs,
      lineHeight: FontSize.xs * 1.4,
    },
    medium: {
      fontSize: FontSize.sm,
      lineHeight: FontSize.sm * 1.4,
    },
    large: {
      fontSize: FontSize.md,
      lineHeight: FontSize.md * 1.4,
    },
    disabled: {
      color: palette.gray400,
    },
  },
  labelComponentContainer: {
    marginLeft: scale(8),
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
  },

  // SVG stilleri
  svg: {
    borderRadius: scale(6),
  },

  // Check icon path stilleri
  checkPath: {
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
};

// Checkbox için yardımcı fonksiyonlar
export const CheckboxHelpers = {
  getVariantStyle: (checked, disabled, useGradient) => {
    if (disabled && checked) {
      return CheckboxVariants.disabledChecked;
    }
    if (disabled && !checked) {
      return CheckboxVariants.disabledUnchecked;
    }
    if (checked && useGradient) {
      return CheckboxVariants.checkedGradient;
    }
    if (checked && !useGradient) {
      return CheckboxVariants.checkedSolid;
    }
    if (!checked && useGradient) {
      return CheckboxVariants.uncheckedGradient;
    }
    return CheckboxVariants.uncheckedSolid;
  },

  getSizeStyle: (size) => {
    return CheckboxSizes[size] || CheckboxSizes.medium;
  },
};
