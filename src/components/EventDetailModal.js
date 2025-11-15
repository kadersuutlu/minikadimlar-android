// EventDetailModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "./CustomButton";
import { Typography } from "../constants/Typography";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;

const EventDetailModal = ({ visible, onClose, event }) => {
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
      <View style={styles.modalContainer}>
        <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardAvoidingView}
          >
            <ScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}
            >
              {/* Date Header - Yan Yana */}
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

          {/* Edit Button - Gradient */}
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Düzenle"
              textStyle={[
                Typography.styles.h6Medium,
                {
                  color: "white",
                  textAlign: "center",
                },
              ]}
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
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    width: "100%",
    maxWidth: scale(335),
  },
  safeArea: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(16),
  },
  keyboardAvoidingView: {
    maxHeight: height * 0.5,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: verticalScale(4),
  },
  dateHeader: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
    lineHeight: 24,
    marginBottom: verticalScale(16),
    textAlign: "left",
  },
  eventContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  colorBar: {
    width: 4,
    borderRadius: 2,
    alignSelf: "stretch",
    marginRight: 12,
    minHeight: 60,
  },
  eventContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  titleText: {
    ...Typography.styles.bodyLargeMedium,
    fontSize: 16,
    lineHeight: 24,
    color: "#363F48",
    textAlign: "left",
    marginBottom: verticalScale(4),
  },
  timeText: {
    ...Typography.styles.bodyMediumRegular,
    fontSize: 14,
    lineHeight: 20,
    color: "#5E656D",
    textAlign: "left",
    marginBottom: verticalScale(8),
  },
  noteText: {
    ...Typography.styles.bodyMediumRegular,
    fontSize: 14,
    lineHeight: 20,
    color: "#5E656D",
    textAlign: "left",
  },
  buttonContainer: {
    marginTop: verticalScale(16),
  },
});

export default EventDetailModal;
