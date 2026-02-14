// components/EventTypeModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { StatusBar } from "expo-status-bar";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import { scale, moderateScale } from "../utils/responsive";

const EventTypeModal = ({ visible, onClose, onSelectType }) => {
  const { width } = useWindowDimensions();

  const handleSelect = (type) => {
    onSelectType(type);
  };

  return (
    <>
      {visible && <StatusBar style="light" />}

      <Modal
        isVisible={visible}
        onBackdropPress={onClose}
        onBackButtonPress={onClose}
        backdropOpacity={0.5}
        backdropColor="#000000"
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver
        useNativeDriverForBackdrop
        hideModalContentWhileAnimating
        style={styles.modal}
        statusBarTranslucent
      >
        <View
          style={[
            styles.modalContainer,
            { width: width - HorizontalSpacing["2xl"] },
          ]}
        >
          {/* Randevu Ekle */}
          <TouchableOpacity
            testID="event_type_appointment_button"
            accessibilityLabel="event_type_appointment_button"
            style={styles.optionButton}
            activeOpacity={0.7}
            onPress={() => handleSelect("randevu")}
          >
            <Text style={styles.optionText}>Randevu Ekle</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Hatırlatıcı Ekle */}
          <TouchableOpacity
            testID="event_type_reminder_button"
            accessibilityLabel="event_type_reminder_button"
            style={styles.optionButton}
            activeOpacity={0.7}
            onPress={() => handleSelect("hatirlatma")}
          >
            <Text style={styles.optionText}>Hatırlatıcı Ekle</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    alignItems: "center",
    margin: 0,
    marginBottom: VerticalSpacing["3xl"],
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    overflow: "hidden",
    paddingVertical: VerticalSpacing.xs,
  },
  optionButton: {
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.lg,
    alignItems: "center",
  },
  optionText: {
    ...TextStyles.bodyLargeMedium,
    fontSize: moderateScale(18),
    lineHeight: moderateScale(28),
    color: palette.gray500,
  },
  divider: {
    height: 1,
    backgroundColor: palette.gray100 || "#E5E7EB",
    marginHorizontal: HorizontalSpacing.lg,
  },
});

export default EventTypeModal;
