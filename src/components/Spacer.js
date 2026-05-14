// components/Spacer.js
import React from "react";
import { View } from "react-native";
import { scale, verticalScale } from "../utils/responsive";
import { VerticalSpacing, HorizontalSpacing } from "../constants/Spacing";

/**
 * Spacer Component
 * Elementler arasına boşluk eklemek için kullanılır
 *
 * @param {string} size - Önceden tanımlı boyut: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'
 * @param {number} height - Özel dikey yükseklik (pixel)
 * @param {number} width - Özel yatay genişlik (pixel)
 * @param {boolean} flex - Flex: 1 olarak genişle
 * @param {string} direction - 'vertical' (default) | 'horizontal'
 *
 * Kullanım Örnekleri:
 * <Spacer size="md" />                    // Dikey 16px boşluk
 * <Spacer size="lg" direction="horizontal" />  // Yatay 20px boşluk
 * <Spacer height={24} />                  // Özel 24px dikey boşluk
 * <Spacer width={12} />                   // Özel 12px yatay boşluk
 * <Spacer flex />                         // Flex boşluk (space-between efekti)
 */
const Spacer = ({
  size,
  height,
  width,
  flex = false,
  direction = "vertical",
}) => {
  // Flex mode
  if (flex) {
    return <View style={{ flex: 1 }} />;
  }

  // Özel height veya width verilmişse
  if (height !== undefined) {
    return <View style={{ height: verticalScale(height) }} />;
  }

  if (width !== undefined) {
    return <View style={{ width: scale(width) }} />;
  }

  // Size prop'u kullanılıyorsa
  if (size) {
    if (direction === "horizontal") {
      return <View style={{ width: HorizontalSpacing[size] || scale(16) }} />;
    }
    return (
      <View style={{ height: VerticalSpacing[size] || verticalScale(16) }} />
    );
  }

  // Default: 16px dikey boşluk
  return <View style={{ height: verticalScale(16) }} />;
};

/**
 * Dikey Spacer - Sadece dikey boşluk için kısa yol
 */
export const VSpacer = ({ size = "md", height }) => (
  <Spacer size={size} height={height} direction="vertical" />
);

/**
 * Yatay Spacer - Sadece yatay boşluk için kısa yol
 */
export const HSpacer = ({ size = "md", width }) => (
  <Spacer size={size} width={width} direction="horizontal" />
);

/**
 * Flex Spacer - Flex boşluk için kısa yol
 */
export const FlexSpacer = () => <Spacer flex />;

export default Spacer;
