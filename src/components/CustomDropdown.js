import React, { useState } from "react";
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

const { width, height } = Dimensions.get("window");

// Responsive helper fonksiyonlar
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const CustomDropdown = ({
  options = [],
  value = "",
  onSelect,
  placeholder = "Seçiniz",
  showPlaceholder = true,
  direction = "down", // "down" veya "up"
}) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (item) => {
    onSelect(item);
    setOpen(false);
  };

  return (
    <View style={styles.wrapper}>
      {/* Dropdown Trigger */}
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setOpen((prev) => !prev)}
        activeOpacity={0.7}
      >
        <Text style={styles.dropdownText}>
          {value
            ? options.find((opt) => opt.value === value)?.label
            : showPlaceholder
            ? placeholder
            : ""}
        </Text>
      </TouchableOpacity>

      {/* Açılır Liste */}
      {open && (
        <View
          style={[
            styles.dropdownList,
            direction === "up" ? { bottom: "100%" } : { top: "100%" },
          ]}
        >
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
            {options.map((item) => (
              <TouchableOpacity
                key={item.value}
                style={styles.option}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.optionText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    zIndex: Platform.OS === "ios" ? 9999 : 1,
    elevation: Platform.OS === "android" ? 10 : 0,
  },
  dropdownButton: {
    borderWidth: 1,
    borderColor: Colors.neutral?.[300] || "#CCC",
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(16),
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: moderateScale(14),
    color: Colors.neutral?.[800] || "#333",
  },
  dropdownList: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#DDD",
    borderRadius: moderateScale(12),
    marginTop: verticalScale(4),
    maxHeight: verticalScale(160), // ✅ Liste en fazla bu kadar olur, sonra kayar
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
    overflow: "hidden",
  },
  option: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(16),
  },
  optionText: {
    fontSize: moderateScale(14),
    color: Colors.neutral?.[800] || "#333",
  },
});

export default CustomDropdown;
