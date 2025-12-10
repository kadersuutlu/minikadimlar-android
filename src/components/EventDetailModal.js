// components/EventDetailModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomButton from "./CustomButton";

const EventDetailModal = ({ visible, onClose, event }) => {
  const { width, height } = useWindowDimensions();

  if (!event) return null;

  const isReminderOrAppointment =
    event.type === "randevu" || event.type === "hatirlatma";

  const formatDate = (dateString) => {
    try {
      const [year, month, day] = dateString.split("-");
      const months = [
        "Ocak",
        "Şubat",
        "Mart",
        "Nisan",
        "Mayıs",
        "Haziran",
        "Temmuz",
        "Ağustos",
        "Eylül",
        "Ekim",
        "Kasım",
        "Aralık",
      ];
      return `${parseInt(day)} ${months[parseInt(month) - 1]}`;
    } catch {
      return dateString;
    }
  };

  // Event tipine göre renk belirle
  const getEventColor = () => {
    const colors = {
      hatirlatma: "#DFE9FF",
      randevu: "#FADEE3",
      bez: "#D3C9C5",
      beslenme: "#D9B9DF",
      uyku: "#A5BFF3",
      buyume: "#CFD4FC",
      saglik: "#BFD9D3",
      ilkler: "#EEC093",
    };
    return colors[event.type] || "#DFE9FF";
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.5}
      backdropColor="#000000"
      animationIn="fadeIn"
      animationOut="fadeOut"
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}
      statusBarTranslucent
    >
      <View style={[styles.modalContainer, { maxWidth: scale(335) }]}>
        <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={[styles.keyboardAvoidingView, { maxHeight: height * 0.5 }]}
          >
            <ScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}
            >
              {/* Date Header */}
              <Text style={styles.dateHeader}>{formatDate(event.date)}</Text>

              {isReminderOrAppointment && (
                <>
                  {/* Color Bar ve Content */}
                  <View style={styles.eventContainer}>
                    <View
                      style={[
                        styles.colorBar,
                        { backgroundColor: getEventColor() },
                      ]}
                    />
                    <View style={styles.eventContent}>
                      {/* Title */}
                      <Text style={styles.titleText}>{event.title}</Text>

                      {/* Time */}
                      <Text style={styles.timeText}>{event.time}</Text>

                      {/* Note - Sadece not varsa göster */}
                      {event.note && event.note.trim().length > 0 && (
                        <Text style={styles.noteText}>{event.note}</Text>
                      )}
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          </KeyboardAvoidingView>

          {/* Edit Button */}
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Düzenle"
              textStyle={styles.buttonText}
              onPress={onClose}
              variant="active"
            />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 0,
    paddingHorizontal: scale(20),
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    width: "100%",
  },
  safeArea: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(16),
  },
  keyboardAvoidingView: {},
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: verticalScale(4),
  },

  // Date Header
  dateHeader: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    lineHeight: moderateScale(24),
    marginBottom: verticalScale(16),
    textAlign: "left",
  },

  // Event Container
  eventContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  colorBar: {
    width: scale(4),
    borderRadius: scale(2),
    alignSelf: "stretch",
    marginRight: scale(12),
    minHeight: verticalScale(60),
  },
  eventContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  titleText: {
    ...TextStyles.bodyLargeMedium,
    fontSize: moderateScale(16),
    lineHeight: moderateScale(24),
    color: palette.gray500,
    textAlign: "left",
    marginBottom: verticalScale(4),
  },
  timeText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    textAlign: "left",
    marginBottom: verticalScale(8),
  },
  noteText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    textAlign: "left",
  },

  // Button
  buttonContainer: {
    marginTop: verticalScale(16),
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default EventDetailModal;
