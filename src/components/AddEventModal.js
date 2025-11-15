import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StatusBar,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomInput from "./CustomInput";
import CustomButton from "./CustomButton";
import CustomDatePicker from "./CustomDatePicker";
import CustomTimePicker from "./CustomTimePicker";
import { Typography } from "../constants/Typography";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;

// Calendar Icon
import Svg, { Path } from "react-native-svg";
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

  return (
    <>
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
                    placeholder={
                      eventType === "randevu"
                        ? "Randevunuzla ilgili detayları buraya ekleyebilirsiniz."
                        : "Hatırlatıcınızla ilgili detayları buraya ekleyebilirsiniz."
                    }
                    value={note}
                    onChangeText={setNote}
                    multiline
                    numberOfLines={5}
                    maxLength={120}
                    isNote={true}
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
                      <CalendarIcon />
                      <Text style={styles.dateTimeText}>
                        {dateSelected
                          ? formatDate(selectedDate)
                          : "Tarih Seçin"}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.dateTimeDisplay}
                      onPress={() => {
                        setShowTimePicker(!showTimePicker);
                        setShowDatePicker(false);
                      }}
                    >
                      <ClockIcon />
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
                textStyle={[
                  Typography.styles.h6Medium,
                  {
                    color: "white",
                    textAlign: "center",
                  },
                ]}
                onPress={handleSave}
                variant={isFormValid ? "active" : "desible"}
                disabled={!isFormValid}
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modal: { justifyContent: "flex-end", margin: 0 },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    maxHeight: height * 0.92,
    minHeight: height * 0.9,
  },
  safeArea: { flex: 1, backgroundColor: "#fff" },
  keyboardAvoidingView: { flex: 1 },
  scrollView: {
    flex: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(8),
  },
  modalTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    textAlign: "center",
    marginVertical: verticalScale(16),
  },
  inputSection: { marginBottom: verticalScale(20) },
  label: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginBottom: verticalScale(8),
  },
  charCount: {
    ...Typography.styles.labelSmallRegular,
    color: "#868C91",
    textAlign: "right",
    marginTop: verticalScale(4),
  },
  dateTimeRow: { flexDirection: "row", gap: scale(12) },
  dateTimeDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    gap: scale(8),
  },
  dateTimeText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#868C91",
  },
  buttonContainer: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
});

export default AddEventModal;
