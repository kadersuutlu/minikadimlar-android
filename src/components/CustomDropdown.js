// CustomDropdown.jsx
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from "react-native";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import ArrowDown from "../../assets/icons/ArrowDown.svg";
import ArrowUp from "../../assets/icons/ArrowUp.svg";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const normalizeOption = (opt) =>
  typeof opt === "object" && opt !== null
    ? { label: String(opt.label ?? opt.value ?? ""), value: opt.value }
    : { label: String(opt), value: opt };

const ensureArray = (s) => (Array.isArray(s) ? s : s ? [s] : []);

const CustomDropdown = ({
  options = [],
  value = "",
  onSelect,
  placeholder = "Seçiniz",
  showPlaceholder = true,
  direction = "down",
  selectedTextStyle,
  unselectedTextStyle,
  optionSelectedTextStyle,
  optionUnselectedTextStyle,
  placeholderTextStyle,
  label,
  labelStyle,
  required = false,
}) => {
  const [open, setOpen] = useState(false);

  // normalize tüm seçenekleri tek biçime al
  const normalizedOptions = useMemo(
    () => (options || []).map((o) => normalizeOption(o)),
    [options]
  );

  const hasSelectedValue =
    value !== "" && normalizedOptions.some((opt) => opt.value === value);

  const buttonTextDefault = hasSelectedValue
    ? Typography.styles.bodyLargeRegular
    : Typography.styles.bodyMediumRegular;

  const getButtonStyleArray = () => {
    const custom = hasSelectedValue ? selectedTextStyle : unselectedTextStyle;
    const customArr = custom ? ensureArray(custom) : [buttonTextDefault];
    return [styles.dropdownText, ...customArr];
  };

  const displayLabel = () => {
    if (hasSelectedValue) {
      const found = normalizedOptions.find((o) => o.value === value);
      return found ? found.label : String(value);
    }
    return showPlaceholder ? placeholder : "";
  };

  const handleSelect = (item) => {
    const norm = normalizeOption(item);
    onSelect && onSelect(norm);
    setOpen(false);
  };

  return (
    <View style={[styles.wrapper, open && styles.wrapperOpen]}>
      {/* Label */}
      {label && (
        <Text
          style={[
            styles.label,
            labelStyle,
            { marginBottom: verticalScale(4) }, // Label ile dropdown arası 4 birim boşluk
          ]}
        >
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setOpen((p) => !p)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            getButtonStyleArray(),
            hasSelectedValue && { marginLeft: moderateScale(4) }, // seçili değer sağa kayar
          ]}
        >
          {displayLabel()}
        </Text>

        {/* ArrowDown/ArrowUp iconları */}
        {open ? (
          <ArrowUp width={20} height={20} stroke="#363F48" />
        ) : (
          <ArrowDown width={20} height={20} stroke="#363F48" />
        )}
      </TouchableOpacity>

      {open && (
        <View
          style={[
            styles.dropdownList,
            direction === "up" ? { bottom: "100%" } : { top: "100%" },
          ]}
        >
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {normalizedOptions.map((item, index) => {
              const isSelected = item.value === value;

              // Seçili/seçisiz için farklı stiller
              const optionSelectedFallback =
                optionSelectedTextStyle ||
                selectedTextStyle ||
                Typography.styles.bodyLargeRegular;
              const optionUnselectedFallback =
                optionUnselectedTextStyle ||
                unselectedTextStyle ||
                Typography.styles.bodyMediumRegular;

              const optionTextStyle = isSelected
                ? ensureArray(optionSelectedFallback)
                : ensureArray(optionUnselectedFallback);

              return (
                <View key={String(item.value)}>
                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => handleSelect(item)}
                  >
                    <Text style={[styles.optionText, ...optionTextStyle]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>

                  {index < normalizedOptions.length - 1 && (
                    <View style={styles.optionSeparator} />
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    zIndex: 1,
    elevation: 1,
  },

  // Dropdown açıkken wrapper'a yüksek zIndex ver
  wrapperOpen: {
    zIndex: 99999,
    elevation: 99999,
  },

  label: {
    // Varsayılan label stili
  },

  required: {
    color: "#5E656D",
  },
  dropdownButton: {
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#E6E6E6",
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(8),
    paddingHorizontal: moderateScale(16),
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: verticalScale(44),
  },
  dropdownText: {
    textAlign: "left",
    flex: 1,
  },
  dropdownList: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#DDD",
    borderRadius: moderateScale(8),
    maxHeight: verticalScale(180),
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 15, // Android için yüksek elevation
    overflow: "hidden",
    zIndex: 99999, // Liste için yüksek zIndex
  },
  option: {
    paddingVertical: verticalScale(12), // 16'dan 12'ye düştü
    paddingHorizontal: moderateScale(20),
  },

  optionSeparator: {
    height: 1,
    backgroundColor: Colors.neutral?.[100] || "#E6E6E6",
    marginHorizontal: moderateScale(20),
  },

  optionText: {
    textAlign: "left",
  },
});

export default CustomDropdown;
