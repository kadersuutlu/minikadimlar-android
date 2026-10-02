// components/CustomDropdown.js
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
  Dimensions,
  StyleSheet,
  Platform,
  Keyboard,
} from "react-native";
import { scale, verticalScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import ChevronDown from "../../assets/icons/ArrowDown.svg";
import ChevronUp from "../../assets/icons/ArrowUp.svg";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

const CustomDropdown = ({
  label,
  required = false,
  placeholder = "Seçiniz",
  value,
  onValueChange,
  options = [],
  disabled = false,
  helperText = "",
  style,
  testID,
  labelStyle,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownLayout, setDropdownLayout] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    pageY: 0,
  });
  const dropdownRef = useRef(null);

  const hasError = helperText && helperText.length > 0;

  // Seçili option'ı bul
  const selectedOption = options.find((opt) => opt.value === value);

  // Dropdown'ı aç/kapa
  const toggleDropdown = () => {
    if (!disabled) {
      if (!isOpen && dropdownRef.current) {
        Keyboard.dismiss();
        dropdownRef.current.measure((x, y, width, height, pageX, pageY) => {
          setDropdownLayout({
            x: pageX,
            y: y,
            width: width,
            height: height,
            pageY: pageY,
          });
        });
      }
      setIsOpen(!isOpen);
    }
  };

  // Option seç
  const selectOption = (option) => {
    onValueChange(option.value);
    setIsOpen(false);
  };

  // Menu yüksekliği hesapla
  const ITEM_HEIGHT = verticalScale(44);
  const maxMenuHeight = Math.min(
    options.length * ITEM_HEIGHT + (options.length - 1) * 0.5,
    verticalScale(200),
  );

  // Menü pozisyonunu hesapla
  const getMenuPosition = () => {
    const menuTop = dropdownLayout.pageY + dropdownLayout.height;
    return menuTop;
  };

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <Text
          testID={testID ? `${testID}_label` : undefined}
          style={[styles.label, labelStyle]}
        >
          {label}
          {required && <Text style={styles.requiredAsterisk}> *</Text>}
        </Text>
      )}

      {/* Dropdown Container */}
      <TouchableOpacity
        testID={testID}
        ref={dropdownRef}
        style={[
          styles.container,
          hasError && { borderColor: "#D03E3E", borderWidth: 1 },
          isOpen && styles.containerFocused,
          disabled && styles.containerDisabled,
        ]}
        onPress={toggleDropdown}
        disabled={disabled}
        activeOpacity={0.7}
        {...props}
      >
        <Text
          style={[styles.text, !selectedOption && styles.placeholderText]}
          numberOfLines={1}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>

        <View style={styles.iconContainer}>
          {isOpen ? (
            <ChevronUp
              width={scale(20)}
              height={scale(20)}
              color={palette.gray400}
            />
          ) : (
            <ChevronDown
              width={scale(20)}
              height={scale(20)}
              color={palette.gray400}
            />
          )}
        </View>
      </TouchableOpacity>

      {/* Helper Text (Error) */}
      {helperText ? (
        <Text
          testID={testID ? `${testID}_error` : undefined}
          style={{
            ...TextStyles.labelSmallRegular,
            color: "#D03E3E",
            marginTop: 6,
          }}
        >
          {helperText}
        </Text>
      ) : null}

      {/* Dropdown Menu - Modal */}
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="none"
        statusBarTranslucent={true}
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.menuContainer,
                {
                  position: "absolute",
                  top: getMenuPosition(),
                  left: dropdownLayout.x || scale(16),
                  width:
                    dropdownLayout.width > 0
                      ? dropdownLayout.width
                      : SCREEN_WIDTH - scale(32),
                  maxHeight: maxMenuHeight,
                },
              ]}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                nestedScrollEnabled={true}
                style={{ maxHeight: maxMenuHeight }}
              >
                {options.map((option, index) => (
                  <React.Fragment key={option.value}>
                    <TouchableOpacity
                      testID={testID ? `${testID}_option_${index}` : undefined}
                      accessibilityLabel={testID ? `${testID}_option_${index}` : undefined}
                      style={[
                        styles.menuItem,
                        value === option.value && styles.menuItemSelected,
                      ]}
                      onPress={() => selectOption(option)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.menuItemText,
                          value === option.value && styles.menuItemTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>

                    {/* Separator - son item'da gösterme */}
                    {index < options.length - 1 && (
                      <View style={styles.separator} />
                    )}
                  </React.Fragment>
                ))}
              </ScrollView>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: verticalScale(8),
    zIndex: 1,
  },
  label: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },
  requiredAsterisk: {
    color: "#FF5252",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: palette.white,
    borderWidth: 0.5,
    borderColor: palette.gray200,
    borderRadius: scale(8),
    height: verticalScale(48),
    paddingHorizontal: scale(16),
  },
  containerFocused: {
    borderColor: palette.gray300,
    borderWidth: 1,
  },
  containerDisabled: {
    opacity: 0.5,
    backgroundColor: palette.gray50,
  },
  text: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray500,
    flex: 1,
  },
  placeholderText: {
    color: palette.gray300,
  },
  iconContainer: {
    width: scale(24),
    height: scale(24),
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "transparent",
  },
  menuContainer: {
    backgroundColor: palette.white,
    borderWidth: 0.5,
    borderColor: palette.gray200,
    borderRadius: scale(8),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  menuItem: {
    height: verticalScale(44),
    paddingHorizontal: scale(14),
    justifyContent: "center",
  },
  menuItemSelected: {
    // Arka plan rengi yok - sadece text rengi değişecek
  },
  menuItemText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  menuItemTextSelected: {
    color: palette.gray500,
    fontWeight: "500",
  },
  separator: {
    height: 0.5,
    backgroundColor: palette.gray100,
  },
});

export default CustomDropdown;
