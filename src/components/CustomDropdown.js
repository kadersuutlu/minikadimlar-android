// components/CustomDropdown.js
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform,
  Keyboard,
  useWindowDimensions,
  Dimensions,
} from "react-native";
import { scale, verticalScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import ChevronDown from "../../assets/icons/ArrowDown.svg";
import ChevronUp from "../../assets/icons/ArrowUp.svg";

const CustomDropdown = ({
  label,
  required = false,
  placeholder = "Seçiniz",
  value,
  onValueChange,
  options = [],
  disabled = false,
  style,
  testID,
  labelStyle,
  ...props
}) => {
  const { width: screenWidth } = useWindowDimensions();

  const [isOpen, setIsOpen] = useState(false);
  const [dropdownLayout, setDropdownLayout] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    pageY: 0,
  });

  const dropdownRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const ITEM_HEIGHT = verticalScale(44);

  const maxMenuHeight = Math.min(
    Math.max(options.length, 1) * ITEM_HEIGHT +
      Math.max(options.length - 1, 0) * 0.5,
    verticalScale(200),
  );

  const toggleDropdown = () => {
    if (disabled) return;

    if (isOpen) {
      setIsOpen(false);
      return;
    }

    Keyboard.dismiss();

    setTimeout(
      () => {
        dropdownRef.current?.measureInWindow((x, y, width, height) => {
          setDropdownLayout({
            x,
            y,
            width,
            height,
            pageY: y,
          });

          setIsOpen(true);
        });
      },
      Platform.OS === "android" ? 250 : 80,
    );
  };

  const selectOption = (option) => {
    onValueChange(option.value);
    setIsOpen(false);
  };

  const getMenuLayout = () => {
    const edgeGap = scale(8);
    const stableScreenHeight = Dimensions.get("window").height;

    const dropdownTop = dropdownLayout.pageY || 0;
    const dropdownHeight = dropdownLayout.height || verticalScale(48);

    const maxAllowedHeight = Math.max(
      ITEM_HEIGHT,
      stableScreenHeight - edgeGap * 2,
    );

    const desiredHeight = Math.min(maxMenuHeight, maxAllowedHeight);

    const menuTopIfBelow = dropdownTop + dropdownHeight + edgeGap;
    const spaceBelow = stableScreenHeight - menuTopIfBelow - edgeGap;
    const spaceAbove = dropdownTop - edgeGap;

    const openAbove = spaceBelow < desiredHeight && spaceAbove > spaceBelow;
    const availableSpace = openAbove ? spaceAbove - edgeGap : spaceBelow;

    const menuHeight = Math.max(
      ITEM_HEIGHT,
      Math.min(desiredHeight, Math.max(ITEM_HEIGHT, availableSpace)),
    );

    let top = openAbove
      ? dropdownTop - menuHeight - edgeGap
      : menuTopIfBelow;

    top = Math.max(
      edgeGap,
      Math.min(top, stableScreenHeight - menuHeight - edgeGap),
    );

    const rawWidth =
      dropdownLayout.width > 0 ? dropdownLayout.width : screenWidth - scale(32);

    const width = Math.min(rawWidth, screenWidth - edgeGap * 2);

    const rawLeft = dropdownLayout.x || scale(16);

    const left = Math.max(
      edgeGap,
      Math.min(rawLeft, screenWidth - width - edgeGap),
    );

    return {
      top,
      menuHeight,
      left,
      width,
    };
  };

  const {
    top: menuTop,
    menuHeight,
    left: menuLeft,
    width: menuWidth,
  } = getMenuLayout();

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text
          testID={testID ? `${testID}_label` : undefined}
          style={[styles.label, labelStyle]}
        >
          {label}
          {required && <Text style={styles.requiredAsterisk}> *</Text>}
        </Text>
      )}

      <TouchableOpacity
        testID={testID}
        ref={dropdownRef}
        style={[
          styles.container,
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

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.menuContainer,
                {
                  position: "absolute",
                  top: menuTop,
                  left: menuLeft,
                  width: menuWidth,
                  maxHeight: menuHeight,
                },
              ]}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                nestedScrollEnabled
                style={{ maxHeight: menuHeight }}
              >
                {options.map((option, index) => (
                  <React.Fragment key={option.value}>
                    <TouchableOpacity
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

export default CustomDropdown;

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

  menuItemSelected: {},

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