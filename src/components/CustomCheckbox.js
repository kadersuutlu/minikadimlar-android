// components/CustomCheckbox.js
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Svg, {
  Rect,
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from "react-native-svg";
import {
  CustomCheckboxStyles,
  CheckboxHelpers,
  CheckboxSizes,
} from "../constants/CustomCheckboxStyles";

const CustomCheckbox = ({
  checked = false,
  onPress,
  label,
  labelComponent,
  disabled = false,
  size = "medium",
  useGradient = true,
  testID,
  style,
  labelStyle,
  checkboxStyle,
  ...props
}) => {
  const sizeConfig = CheckboxHelpers.getSizeStyle(size);
  const variantStyle = CheckboxHelpers.getVariantStyle(
    checked,
    disabled,
    useGradient,
  );
  const sizeValue = sizeConfig.size;

  const renderCheckbox = () => {
    const viewBox = `0 0 ${20} ${20}`;
    const scale = sizeConfig.iconScale;

    if (checked && variantStyle.gradientColors) {
      // Checked with gradient
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox={viewBox}>
          <Defs>
            <SvgLinearGradient
              id="checkGradient"
              x1="0"
              y1="10"
              x2="20"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor={variantStyle.gradientColors[0]} />
              <Stop offset="100%" stopColor={variantStyle.gradientColors[1]} />
            </SvgLinearGradient>
          </Defs>
          <Rect width="20" height="20" rx="6" fill="url(#checkGradient)" />
          <Path
            d={`M${16.5 * scale} ${6 * scale}L${7.875 * scale} ${14 * scale}L${
              4 * scale
            } ${10.5 * scale}`}
            stroke={variantStyle.checkColor}
            strokeWidth={CustomCheckboxStyles.checkPath.strokeWidth}
            strokeLinecap={CustomCheckboxStyles.checkPath.strokeLinecap}
            strokeLinejoin={CustomCheckboxStyles.checkPath.strokeLinejoin}
            fill="none"
          />
        </Svg>
      );
    } else if (checked && variantStyle.backgroundColor) {
      // Checked solid
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox={viewBox}>
          <Rect
            width="20"
            height="20"
            rx="6"
            fill={variantStyle.backgroundColor}
          />
          <Path
            d={`M${16.5 * scale} ${6 * scale}L${7.875 * scale} ${14 * scale}L${
              4 * scale
            } ${10.5 * scale}`}
            stroke={variantStyle.checkColor}
            strokeWidth={CustomCheckboxStyles.checkPath.strokeWidth}
            strokeLinecap={CustomCheckboxStyles.checkPath.strokeLinecap}
            strokeLinejoin={CustomCheckboxStyles.checkPath.strokeLinejoin}
            fill="none"
          />
        </Svg>
      );
    } else if (!checked && variantStyle.gradientColors) {
      // Unchecked with gradient border
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox={viewBox}>
          <Defs>
            <SvgLinearGradient
              id="borderGradient"
              x1="0"
              y1="10"
              x2="20"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor={variantStyle.gradientColors[0]} />
              <Stop offset="100%" stopColor={variantStyle.gradientColors[1]} />
            </SvgLinearGradient>
          </Defs>
          <Rect
            x="0.75"
            y="0.75"
            width="18.5"
            height="18.5"
            rx="5.25"
            stroke="url(#borderGradient)"
            strokeWidth={variantStyle.borderWidth}
            fill={variantStyle.backgroundColor}
          />
        </Svg>
      );
    } else {
      // Unchecked solid border
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox={viewBox}>
          <Rect
            x="0.75"
            y="0.75"
            width="18.5"
            height="18.5"
            rx="5.25"
            stroke={variantStyle.borderColor}
            strokeWidth={variantStyle.borderWidth}
            fill={variantStyle.backgroundColor}
          />
        </Svg>
      );
    }
  };

  return (
    <TouchableOpacity
      style={[CustomCheckboxStyles.container, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      {...props}
    >
      <View style={[CustomCheckboxStyles.checkboxWrapper, checkboxStyle]}>
        {renderCheckbox()}
      </View>

      {labelComponent ? (
        <View style={CustomCheckboxStyles.labelComponentContainer}>
          {labelComponent}
        </View>
      ) : (
        label && (
          <Text
            style={[
              CustomCheckboxStyles.label.base,
              CustomCheckboxStyles.label[size],
              disabled && CustomCheckboxStyles.label.disabled,
              labelStyle,
            ]}
          >
            {label}
          </Text>
        )
      )}
    </TouchableOpacity>
  );
};

export default CustomCheckbox;
