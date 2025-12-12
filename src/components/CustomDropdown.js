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
  StatusBar,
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
  style,
  labelStyle,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownLayout, setDropdownLayout] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const dropdownRef = useRef(null);

  // Seçili option'ı bul
  const selectedOption = options.find((opt) => opt.value === value);

  // Dropdown'ı aç/kapa
  const toggleDropdown = () => {
    if (!disabled) {
      if (!isOpen && dropdownRef.current) {
        dropdownRef.current.measureInWindow((x, y, width, height) => {
          // Android'de StatusBar yüksekliğini hesaba kat
          const statusBarHeight =
            Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;
          setDropdownLayout({
            x,
            y: y,
            width,
            height,
            statusBarHeight,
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
    options.length * ITEM_HEIGHT,
    verticalScale(180)
  );

  // Yukarı mı aşağı mı açılacak hesapla
  const spaceBelow = SCREEN_HEIGHT - dropdownLayout.y - dropdownLayout.height;
  const spaceAbove = dropdownLayout.y;

  // Eğer aşağıda yeterli yer yoksa ve yukarıda daha fazla yer varsa yukarı aç
  const shouldOpenUpward =
    spaceBelow < maxMenuHeight + 20 && spaceAbove > spaceBelow;

  // Gerçek menu yüksekliği (yer kısıtlamasına göre)
  const availableSpace = shouldOpenUpward ? spaceAbove - 20 : spaceBelow - 20;
  const menuHeight = Math.min(maxMenuHeight, availableSpace);

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={styles.requiredAsterisk}> *</Text>}
        </Text>
      )}

      {/* Dropdown Container */}
      <TouchableOpacity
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

      {/* Dropdown Menu - Modal */}
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.menuContainer,
                  {
                    position: "absolute",
                    left: dropdownLayout.x,
                    width:
                      dropdownLayout.width > 0
                        ? dropdownLayout.width
                        : SCREEN_WIDTH - scale(32),
                    maxHeight: menuHeight,
                    // Yukarı veya aşağı aç
                    ...(shouldOpenUpward
                      ? {
                          bottom: SCREEN_HEIGHT - dropdownLayout.y + scale(4),
                        }
                      : {
                          top:
                            dropdownLayout.y + dropdownLayout.height + scale(4),
                        }),
                  },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={true}
                  bounces={false}
                  nestedScrollEnabled={true}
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
                            value === option.value &&
                              styles.menuItemTextSelected,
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
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: verticalScale(16),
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
    borderColor: "#6781F5",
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
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
  menuContainer: {
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.gray200,
    borderRadius: scale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  menuItem: {
    height: verticalScale(44),
    paddingHorizontal: scale(16),
    justifyContent: "center",
  },
  menuItemSelected: {
    backgroundColor: "#F0F4FF",
  },
  menuItemText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  menuItemTextSelected: {
    color: "#6781F5",
    fontWeight: "500",
  },
  separator: {
    height: 0.5,
    backgroundColor: palette.gray100,
    marginHorizontal: scale(8),
  },
});

export default CustomDropdown;
