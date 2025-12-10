// components/AddEventModal.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomInput from "./CustomInput";
import CustomButton from "./CustomButton";
import CustomDatePicker from "./CustomDatePicker";
import CustomTimePicker from "./CustomTimePicker";

// Calendar Icon
const CalendarIcon = ({ size = 20, color = "#6B7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Clock Icon
const ClockIcon = ({ size = 20, color = "#6B7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 6V12L16 14"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AddEventModal = ({ visible, onClose, onSave, eventType = "randevu" }) => {
  const { width, height } = useWindowDimensions();

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateSelected, setDateSelected] = useState(false);
  const [timeSelected, setTimeSelected] = useState(false);

  useEffect(() => {
    if (visible) resetForm();
  }, [visible, eventType]);

  const resetForm = () => {
    setTitle("");
    setNote("");
    setSelectedDate(new Date());
    setSelectedTime(new Date());
    setShowDatePicker(false);
    setShowTimePicker(false);
    setDateSelected(false);
    setTimeSelected(false);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setDateSelected(true);
  };

  const handleTimeChange = (time) => {
    setSelectedTime(time);
    setTimeSelected(true);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    if (!isFormValid) return;

    const eventData = {
      title: title.trim(),
      note: note.trim(),
      date: selectedDate.toISOString().split("T")[0],
      time: selectedTime.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    onSave(eventData);
    handleClose();
  };

  const formatDate = (date) => {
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
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date) =>
    date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  const isFormValid = title.trim().length > 0 && dateSelected && timeSelected;

  // Input variant belirleme
  const getTitleVariant = () => {
    if (title.length > 0) return "filled";
    return "empty";
  };

  const getNoteVariant = () => {
    if (note.length > 0) return "filled";
    return "empty";
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      backdropOpacity={0.5}
      backdropColor="#000000"
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}
      statusBarTranslucent
      onModalShow={() => {
        StatusBar.setBackgroundColor("rgba(0,0,0,0.5)", true);
      }}
      onModalHide={() => {
        StatusBar.setBackgroundColor("transparent", true);
      }}
    >
      <View
        style={[
          styles.modalContainer,
          { maxHeight: height * 0.92, minHeight: height * 0.9 },
        ]}
      >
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
            >
              <Text style={styles.modalTitle}>
                {eventType === "randevu" ? "Randevu Ekle" : "Hatırlatma Ekle"}
              </Text>

              {/* Title Input */}
              <View style={styles.inputSection}>
                <Text style={styles.label}>
                  {eventType === "randevu"
                    ? "Randevu Başlığı"
                    : "Hatırlatıcı Başlığı"}
                </Text>
                <CustomInput
                  variant={getTitleVariant()}
                  placeholder={
                    eventType === "randevu"
                      ? "Randevunuza bir başlık verin"
                      : "Hatırlatıcınıza bir başlık verin"
                  }
                  value={title}
                  onChangeText={setTitle}
                  maxLength={30}
                />
                <Text style={styles.charCount}>{title.length}/30</Text>
              </View>

              {/* Notes Input */}
              <View style={styles.inputSection}>
                <Text style={styles.label}>Notlarınız</Text>
                <CustomInput
                  variant={getNoteVariant()}
                  placeholder={
                    eventType === "randevu"
                      ? "Randevunuzla ilgili detayları buraya ekleyebilirsiniz."
                      : "Hatırlatıcınızla ilgili detayları buraya ekleyebilirsiniz."
                  }
                  value={note}
                  onChangeText={setNote}
                  maxLength={120}
                />
                <Text style={styles.charCount}>{note.length}/120</Text>
              </View>

              {/* Date and Time */}
              <View style={styles.inputSection}>
                <Text style={styles.label}>
                  {eventType === "randevu"
                    ? "Randevu Zamanı"
                    : "Hatırlatma Zamanı"}
                </Text>

                <View style={styles.dateTimeRow}>
                  <TouchableOpacity
                    style={styles.dateTimeDisplay}
                    onPress={() => {
                      setShowDatePicker(!showDatePicker);
                      setShowTimePicker(false);
                    }}
                  >
                    <CalendarIcon color={palette.gray400} />
                    <Text style={styles.dateTimeText}>
                      {dateSelected ? formatDate(selectedDate) : "Tarih Seçin"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.dateTimeDisplay}
                    onPress={() => {
                      setShowTimePicker(!showTimePicker);
                      setShowDatePicker(false);
                    }}
                  >
                    <ClockIcon color={palette.gray400} />
                    <Text style={styles.dateTimeText}>
                      {timeSelected ? formatTime(selectedTime) : "Saat Seçin"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Pickers */}
              {showDatePicker && (
                <CustomDatePicker
                  value={selectedDate}
                  onChange={handleDateChange}
                />
              )}
              {showTimePicker && (
                <CustomTimePicker
                  value={selectedTime}
                  onChange={handleTimeChange}
                />
              )}

              <View style={{ height: verticalScale(20) }} />
            </ScrollView>
          </KeyboardAvoidingView>

          <View style={styles.buttonContainer}>
            <CustomButton
              title="Kaydet"
              textStyle={styles.buttonText}
              onPress={handleSave}
              variant={isFormValid ? "active" : "disabled"}
              disabled={!isFormValid}
            />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    overflow: "hidden",
  },
  safeArea: {
    flex: 1,
    backgroundColor: palette.white,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(8),
  },
  modalTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
    marginVertical: verticalScale(16),
  },

  // Input Section
  inputSection: {
    marginBottom: verticalScale(20),
  },
  label: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: verticalScale(8),
  },
  charCount: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: verticalScale(4),
  },

  // Date Time
  dateTimeRow: {
    flexDirection: "row",
    gap: scale(12),
  },
  dateTimeDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.gray50 || "#F9FAFB",
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    gap: scale(8),
  },
  dateTimeText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
  },

  // Button
  buttonContainer: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    borderTopWidth: 1,
    borderTopColor: palette.gray50 || "#F3F4F6",
    backgroundColor: palette.white,
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default AddEventModal;
