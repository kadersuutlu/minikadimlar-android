// components/AddEventModal.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  useWindowDimensions,
  Keyboard,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Alert, // ✅ EKLE
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Svg, { Path } from "react-native-svg";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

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

const AddEventModal = ({
  visible,
  onClose,
  onSave,
  eventType = "randevu",
  editData = null,
}) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateSelected, setDateSelected] = useState(false);
  const [timeSelected, setTimeSelected] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isNotesFocused, setIsNotesFocused] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Keyboard listener
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true),
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false),
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (visible) {
      if (editData) {
        setIsEditMode(true);
        let cleanTitle = editData.title || "";
        if (cleanTitle.startsWith("Hatırlatma - ")) {
          cleanTitle = cleanTitle.replace("Hatırlatma - ", "");
        }
        setTitle(cleanTitle);
        setNote(editData.note || editData.notes || "");

        if (editData.date) {
          const dateParts = editData.date.split("-");
          if (dateParts.length === 3) {
            const dateObj = new Date(
              parseInt(dateParts[0]),
              parseInt(dateParts[1]) - 1,
              parseInt(dateParts[2]),
            );
            setSelectedDate(dateObj);
            setDateSelected(true);
          }
        }

        if (editData.time) {
          const timeParts = editData.time.split(":");
          if (timeParts.length >= 2) {
            const timeObj = new Date();
            timeObj.setHours(parseInt(timeParts[0]));
            timeObj.setMinutes(parseInt(timeParts[1]));
            setSelectedTime(timeObj);
            setTimeSelected(true);
          }
        }
      } else {
        resetForm();
      }
    }
  }, [visible, editData]);

  const resetForm = () => {
    setTitle("");
    setNote("");
    setSelectedDate(new Date());
    setSelectedTime(new Date());
    setShowDatePicker(false);
    setShowTimePicker(false);
    setDateSelected(false);
    setTimeSelected(false);
    setIsEditMode(false);
    setIsNotesFocused(false);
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
    Keyboard.dismiss();
    setShowDatePicker(false);
    setShowTimePicker(false);
    resetForm();
    onClose();
  };

  // ✅ YENİ: Date/Time Format Helper Functions
  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatTimeForAPI = (date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  // ✅ GÜNCELLENMİŞ: handleSave
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Uyarı", "Lütfen başlık giriniz");
      return;
    }

    try {
      setIsSaving(true);

      const eventData = {
        title: title.trim(),
        note: note.trim(),
        date: formatDateForAPI(selectedDate), // ✅ "2026-01-31"
        time: formatTimeForAPI(selectedTime), // ✅ "14:30"
        isEdit: !!editData,
        id: editData?.id,
      };

      console.log("═══════════════════════════════════════");
      console.log("📝 Event kaydediliyor:");
      console.log("  Type:", eventType);
      console.log("  Title:", eventData.title);
      console.log("  Date:", eventData.date);
      console.log("  Time:", eventData.time);
      console.log("═══════════════════════════════════════");

      await onSave(eventData);
      handleClose();
    } catch (error) {
      console.error("❌ Event kaydetme hatası:", error);
      Alert.alert("Hata", "Event kaydedilemedi");
    } finally {
      setIsSaving(false);
    }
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

  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const isFormValid = title.trim().length > 0 && dateSelected && timeSelected;
  const getTitleVariant = () => (title.length > 0 ? "filled" : "empty");

  const handleDateTimePress = (type) => {
    Keyboard.dismiss();
    if (type === "date") {
      setShowDatePicker(!showDatePicker);
      setShowTimePicker(false);
    } else {
      setShowTimePicker(!showTimePicker);
      setShowDatePicker(false);
    }
  };

  const dismissPickers = () => {
    setShowDatePicker(false);
    setShowTimePicker(false);
  };

  const getModalTitle = () => {
    if (isEditMode) {
      return eventType === "randevu" ? "Randevu Düzenle" : "Hatırlatma Düzenle";
    }
    return eventType === "randevu" ? "Randevu Ekle" : "Hatırlatma Ekle";
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
      statusBarTranslucent={true}
    >
      {visible && <StatusBar style="light" />}

      <View style={styles.overlay}>
        {/* Backdrop - Modal dışına tıklayınca kapat */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoidingView}
          keyboardVerticalOffset={0}
        >
          <View style={[styles.container, { height: "96%" }]}>
            {/* Modal Handle */}
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>

            {/* Title */}
            <Text style={styles.modalTitle}>{getModalTitle()}</Text>

            {/* Scrollable Content */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.scrollView}
              contentContainerStyle={[
                styles.scrollContent,
                keyboardVisible && { paddingBottom: 150 },
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              nestedScrollEnabled={true}
              bounces={false}
            >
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
                  onFocus={dismissPickers}
                />
                <Text style={styles.charCount}>{title.length}/30</Text>
              </View>

              {/* Notes Input */}
              <View style={styles.inputSection}>
                <Text style={styles.label}>Notlarınız</Text>
                <TextInput
                  style={[
                    styles.textAreaInput,
                    isNotesFocused && styles.textAreaInputFocused,
                  ]}
                  placeholder={
                    eventType === "randevu"
                      ? "Randevunuzla ilgili detayları buraya ekleyebilirsiniz."
                      : "Hatırlatıcınızla ilgili detayları buraya ekleyebilirsiniz."
                  }
                  placeholderTextColor={palette.gray300}
                  value={note}
                  onChangeText={setNote}
                  maxLength={120}
                  multiline
                  textAlignVertical="top"
                  onFocus={() => {
                    dismissPickers();
                    setIsNotesFocused(true);
                  }}
                  onBlur={() => setIsNotesFocused(false)}
                  autoCorrect={false}
                  autoCapitalize="none"
                  spellCheck={false}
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
                    style={[
                      styles.dateTimeDisplay,
                      showDatePicker && styles.dateTimeDisplayActive,
                    ]}
                    onPress={() => handleDateTimePress("date")}
                    activeOpacity={0.7}
                  >
                    <CalendarIcon
                      color={showDatePicker ? palette.gray500 : palette.gray400}
                      size={isSmallDevice ? scale(18) : scale(20)}
                    />
                    <Text
                      style={[
                        styles.dateTimeText,
                        (dateSelected || showDatePicker) &&
                          styles.dateTimeTextFilled,
                      ]}
                    >
                      {dateSelected ? formatDate(selectedDate) : "Tarih Seçin"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.dateTimeDisplay,
                      showTimePicker && styles.dateTimeDisplayActive,
                    ]}
                    onPress={() => handleDateTimePress("time")}
                    activeOpacity={0.7}
                  >
                    <ClockIcon
                      color={showTimePicker ? palette.gray500 : palette.gray400}
                      size={isSmallDevice ? scale(18) : scale(20)}
                    />
                    <Text
                      style={[
                        styles.dateTimeText,
                        (timeSelected || showTimePicker) &&
                          styles.dateTimeTextFilled,
                      ]}
                    >
                      {timeSelected ? formatTime(selectedTime) : "Saat Seçin"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Date Picker */}
              {showDatePicker && (
                <View style={styles.pickerContainer}>
                  <CustomDatePicker
                    value={selectedDate}
                    onChange={handleDateChange}
                  />
                </View>
              )}

              {/* Time Picker */}
              {showTimePicker && (
                <View style={styles.pickerContainer}>
                  <CustomTimePicker
                    value={selectedTime}
                    onChange={handleTimeChange}
                  />
                </View>
              )}

              {/* Spacer */}
              <View style={{ flex: 1, minHeight: VerticalSpacing.xl }} />
            </ScrollView>

            {/* Button - Klavye açıkken gizle */}
            {!keyboardVisible && (
              <View
                style={[
                  styles.buttonContainer,
                  {
                    paddingBottom: Math.max(insets.bottom, VerticalSpacing.lg),
                  },
                ]}
              >
                <CustomButton
                  title={isSaving ? "Kaydediliyor..." : "Kaydet"}
                  textStyle={styles.buttonText}
                  onPress={handleSave}
                  variant={isFormValid ? "active" : "disabled"}
                  disabled={isSaving}
                />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  backdrop: {
    flex: 1,
  },
  keyboardAvoidingView: {
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    overflow: "hidden",
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: VerticalSpacing.sm,
  },
  handle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray200 || "#D1D5DB",
    borderRadius: scale(2),
  },
  modalTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: HorizontalSpacing.lg,
    paddingBottom: VerticalSpacing.md,
    flexGrow: 1,
  },
  inputSection: {
    marginBottom: isSmallDevice ? VerticalSpacing.md : VerticalSpacing.lg,
  },
  label: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
  },
  charCount: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: VerticalSpacing["2xs"],
  },
  // Notes TextArea Input
  textAreaInput: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
    minHeight: verticalScale(120),
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  textAreaInputFocused: {
    borderColor: palette.blue500 || "#5B98E8",
    borderWidth: 1,
  },
  dateTimeRow: {
    flexDirection: "row",
    gap: Gap.sm,
  },
  dateTimeDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingHorizontal: isSmallDevice
      ? HorizontalSpacing.sm
      : HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
    gap: Gap.xs,
  },
  dateTimeDisplayActive: {
    borderColor: palette.blue500 || "#5B98E8",
    borderWidth: 1.5,
  },
  dateTimeText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    flex: 1,
  },
  dateTimeTextFilled: {
    color: palette.gray500,
  },
  pickerContainer: {
    marginTop: VerticalSpacing.sm,
    marginBottom: VerticalSpacing.md,
  },
  buttonContainer: {
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.md,
    backgroundColor: "transparent",
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default AddEventModal;
