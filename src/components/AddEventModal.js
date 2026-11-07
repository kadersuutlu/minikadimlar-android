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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import Svg, { Path } from "react-native-svg";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";
import CustomInput from "./CustomInput";
import CustomButton from "./CustomButton";
import CustomDatePicker from "./CustomDatePicker";
import CustomTimePicker from "./CustomTimePicker";
import AppAlertModal from "./AppAlertModal";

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

const parseTimeFromEditData = (data) => {
  if (!data?.time) return new Date();
  try {
    const parts = data.time.split(":");
    if (parts.length >= 2) {
      const t = new Date();
      t.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
      return t;
    }
  } catch {
    /* ignored */
  }
  return new Date();
};

const parseDateFromEditData = (data, initialDate) => {
  let targetDate = data?.date;
  if (!targetDate && typeof initialDate === "string") {
    targetDate = initialDate;
  }
  if (!targetDate) return new Date();
  try {
    const parts = targetDate.split("-");
    if (parts.length === 3) {
      const d = new Date(
        parseInt(parts[0], 10),
        parseInt(parts[1], 10) - 1,
        parseInt(parts[2], 10),
      );
      if (!isNaN(d.getTime())) return d;
    }
  } catch {
    /* ignored */
  }
  return new Date();
};

const AddEventModal = ({
  visible,
  onClose,
  onSave,
  onDelete,
  eventType = "randevu",
  editData = null,
  initialDate = null,
  babyName = null,
}) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(() =>
    parseDateFromEditData(editData, initialDate),
  );
  const [selectedTime, setSelectedTime] = useState(() =>
    parseTimeFromEditData(editData),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isNotesFocused, setIsNotesFocused] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteInFlightRef = useRef(false);
  const [dateDisplayed, setDateDisplayed] = useState(() => !!editData || !!initialDate);
  const [timeDisplayed, setTimeDisplayed] = useState(() => !!editData);

  // APPT-005: Uyarılar native Alert yerine uygulama içi popup ile gösterilir.
  const [alertState, setAlertState] = useState({
    visible: false,
    title: "",
    message: "",
  });
  const showAlert = (title, message) =>
    setAlertState({ visible: true, title, message });
  const hideAlert = () => setAlertState((s) => ({ ...s, visible: false }));

  // APPT-005: Geçersiz (geçmiş) bir seçim reddedildiğinde çark kendi iç
  // state'inde reddedilen değerde kalıyordu; seçili tarih ile görünen çark
  // ayrışıyordu. Key artırılarak picker son GEÇERLİ değerle yeniden kurulur.
  const [pickerResetKey, setPickerResetKey] = useState(0);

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
        if (cleanTitle.startsWith("Hatırlatma - "))
          cleanTitle = cleanTitle.replace("Hatırlatma - ", "");
        setTitle(cleanTitle);
        setNote(editData.note ?? editData.notes ?? "");
        const parsedDate = parseDateFromEditData(editData, initialDate);
        setSelectedDate(parsedDate);
        setDateDisplayed(true);
        const parsedTime = parseTimeFromEditData(editData);
        setSelectedTime(parsedTime);
        setTimeDisplayed(true);
      } else {
        resetForm();
      }
    }
  }, [visible, editData, initialDate]);

  const resetForm = () => {
    setTitle("");
    setNote("");
    setSelectedDate(parseDateFromEditData(null, initialDate));
    setSelectedTime(new Date());
    setShowDatePicker(false);
    setShowTimePicker(false);
    setDateDisplayed(!!initialDate);
    setTimeDisplayed(false);
    setIsEditMode(false);
    setIsNotesFocused(false);
    setConfirmingDelete(false);
    setIsDeleting(false);
  };

  const handleConfirmDelete = async () => {
    if (deleteInFlightRef.current || isDeleting || !onDelete || !editData) return;
    deleteInFlightRef.current = true;
    setIsDeleting(true);
    let deleted = false;
    try {
      deleted = await onDelete({
        ...editData,
        type: editData.type || eventType,
      });
    } finally {
      deleteInFlightRef.current = false;
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
    if (deleted) {
      handleClose();
    }
  };

  const handleDateChange = (date) => {
    if (!editData) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const selectedStart = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      );
      if (selectedStart < todayStart) {
        showAlert("Geçersiz Tarih", "Geçmiş bir tarih seçilemez.");
        setPickerResetKey((k) => k + 1);
        return;
      }
    }
    setSelectedDate(date);
    setDateDisplayed(true);
  };

  const handleTimeChange = (time) => {
    if (!editData && dateDisplayed) {
      const now = new Date();
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );
      const selectedStart = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
      );
      if (selectedStart.getTime() === todayStart.getTime()) {
        const selectedDateTime = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate(),
          time.getHours(),
          time.getMinutes(),
        );
        if (selectedDateTime < now) {
          showAlert("Geçersiz Saat", "Geçmiş bir saat seçilemez.");
          setPickerResetKey((k) => k + 1);
          return;
        }
      }
    }
    setSelectedTime(time);
    setTimeDisplayed(true);
  };

  const handleClose = () => {
    Keyboard.dismiss();
    setShowDatePicker(false);
    setShowTimePicker(false);
    resetForm();
    onClose();
  };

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

  const handleSave = async () => {
    if (!title.trim()) {
      showAlert("Eksik Bilgi", "Lütfen bir başlık girin.");
      return;
    }

    // ✅ FIX 6: Tarih seçilmeden kayıt engeli
    if (!dateDisplayed) {
      showAlert("Eksik Bilgi", "Lütfen bir tarih seçin.");
      return;
    }

    // ✅ FIX 6: Saat seçilmeden kayıt engeli — modal kapanmaz, uyarı verilir
    if (!timeDisplayed) {
      showAlert("Eksik Bilgi", "Lütfen bir saat seçin.");
      return;
    }

    // ✅ FIX 5: Geçmiş tarih kontrolü — sadece yeni etkinlik eklerken
    if (!editData) {
      const now = new Date();
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );
      const selected = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
      );

      if (selected < todayStart) {
        showAlert("Geçersiz Tarih", "Geçmiş bir tarihe etkinlik eklenemez.");
        return;
      }
      if (selected.getTime() === todayStart.getTime() && selectedTime) {
        const selectedDateTime = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate(),
          selectedTime.getHours(),
          selectedTime.getMinutes(),
        );
        if (selectedDateTime < now) {
          showAlert(
            "Geçersiz Saat",
            "Geçmiş bir saate hatırlatıcı eklenemez.",
          );
          return;
        }
      }
    }

    try {
      setIsSaving(true);
      const dateStr = formatDateForAPI(selectedDate);
      const timeStr = formatTimeForAPI(selectedTime);

      console.log("💾 Kaydet — tarih:", dateStr, "saat:", timeStr);

      const eventData = {
        title: title.trim(),
        note: note.trim(),
        date: dateStr,
        time: timeStr,
        isEdit: !!editData,
        id: editData?.id,
      };

      await onSave(eventData);
      handleClose(); // ✅ Sadece başarılı olunca kapat
    } catch (error) {
      console.error("❌ Etkinlik kaydedilemedi:", error);
      showAlert(
        "Kayıt Başarısız",
        "Etkinlik kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
      // ✅ FIX 5: Hata durumunda modal kapanmıyor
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

  // ✅ FIX 6: isFormValid artık timeDisplayed ve dateDisplayed kontrolünü de içeriyor
  const isFormValid = title.trim().length > 0 && dateDisplayed && timeDisplayed;
  const getTitleVariant = () => (title.length > 0 ? "filled" : "empty");

  const handleDateTimePress = (type) => {
    Keyboard.dismiss();
    if (type === "date") {
      setShowDatePicker(!showDatePicker);
      setShowTimePicker(false);
      setDateDisplayed(true);
    } else {
      setShowTimePicker(!showTimePicker);
      setShowDatePicker(false);
      setTimeDisplayed(true);
    }
  };

  const dismissPickers = () => {
    setShowDatePicker(false);
    setShowTimePicker(false);
  };

  const getModalTitle = () => {
    const action = isEditMode ? "Düzenle" : "Ekle";
    const typeLabel = eventType === "randevu" ? "Randevu" : "Hatırlatma";
    if (babyName) {
      return `${babyName} - ${typeLabel} ${action}`;
    }
    return `${typeLabel} ${action}`;
  };

  const screenPrefix = eventType === "randevu" ? "appointment" : "reminder";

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
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoidingView}
          keyboardVerticalOffset={0}
        >
          <View style={[styles.container, { height: "96%" }]}>
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>

            <View style={styles.headerRow}>
              <Text
                testID={`${screenPrefix}_modal_title`}
                accessibilityLabel={`${screenPrefix}_modal_title`}
                style={styles.modalTitle}
              >
                {getModalTitle()}
              </Text>
              <TouchableOpacity
                testID={`${screenPrefix}_close_button`}
                accessibilityLabel={`${screenPrefix}_close_button`}
                onPress={handleClose}
                style={styles.closeButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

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
              scrollEnabled={!showDatePicker && !showTimePicker}
            >
              <View style={styles.inputSection}>
                <Text style={styles.label}>
                  {eventType === "randevu"
                    ? "Randevu Başlığı"
                    : "Hatırlatıcı Başlığı"}
                </Text>
                <CustomInput
                  testID={`${screenPrefix}_title_input`}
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

              <View style={styles.inputSection}>
                <Text style={styles.label}>
                  Notlarınız{" "}
                  <Text style={styles.labelOptional}>(opsiyonel)</Text>
                </Text>
                <TextInput
                  testID={`${screenPrefix}_notes_input`}
                  accessibilityLabel={`${screenPrefix}_notes_input`}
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

              <View style={styles.inputSection}>
                <Text style={styles.label}>
                  {eventType === "randevu"
                    ? "Randevu Zamanı"
                    : "Hatırlatma Zamanı"}
                </Text>
                <View style={styles.dateTimeRow}>
                  <TouchableOpacity
                    testID={`${screenPrefix}_date_button`}
                    accessibilityLabel={`${screenPrefix}_date_button`}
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
                        (dateDisplayed || showDatePicker) &&
                          styles.dateTimeTextFilled,
                      ]}
                    >
                      {dateDisplayed ? formatDate(selectedDate) : "Tarih Seçin"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    testID={`${screenPrefix}_time_button`}
                    accessibilityLabel={`${screenPrefix}_time_button`}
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
                        (timeDisplayed || showTimePicker) &&
                          styles.dateTimeTextFilled,
                      ]}
                    >
                      {timeDisplayed ? formatTime(selectedTime) : "Saat Seçin"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {showDatePicker && <View style={{ height: 0 }} />}

              {showTimePicker && <View style={{ height: 0 }} />}

              <View style={{ flex: 1, minHeight: VerticalSpacing.xl }} />
            </ScrollView>

            {showDatePicker && (
              <View
                testID={`${screenPrefix}_date_picker`}
                accessibilityLabel={`${screenPrefix}_date_picker`}
                style={styles.pickerContainer}
              >
                <CustomDatePicker
                  key={`date-${pickerResetKey}`}
                  value={selectedDate}
                  onChange={handleDateChange}
                />
              </View>
            )}

            {showTimePicker && (
              <View
                testID={`${screenPrefix}_time_picker`}
                accessibilityLabel={`${screenPrefix}_time_picker`}
                style={styles.pickerContainer}
              >
                <CustomTimePicker
                  key={`time-${pickerResetKey}`}
                  value={selectedTime}
                  onChange={handleTimeChange}
                />
              </View>
            )}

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
                  testID={`${screenPrefix}_save_button`}
                  title={isSaving ? "Kaydediliyor..." : "Kaydet"}
                  textStyle={styles.buttonText}
                  onPress={handleSave}
                  variant={isFormValid ? "active" : "disabled"}
                  disabled={!isFormValid || isSaving}
                />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>

      <AppAlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        onClose={hideAlert}
        testIDPrefix={screenPrefix}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  backdrop: { flex: 1 },
  keyboardAvoidingView: { justifyContent: "flex-end" },
  container: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    overflow: "hidden",
  },
  handleContainer: { alignItems: "center", paddingTop: VerticalSpacing.sm },
  handle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray200 || "#D1D5DB",
    borderRadius: scale(2),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: HorizontalSpacing.lg,
    position: "relative",
  },
  modalTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
    paddingVertical: VerticalSpacing.md,
    flex: 1,
  },
  closeButton: {
    position: "absolute",
    right: HorizontalSpacing.lg,
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: palette.gray50 || "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    ...TextStyles.h6Medium,
    color: palette.gray400,
  },
  scrollView: { flex: 1 },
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
  labelOptional: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
    fontWeight: "400",
  },
  charCount: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: VerticalSpacing["2xs"],
  },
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
  dateTimeRow: { flexDirection: "row", gap: Gap.sm },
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
  dateTimeTextFilled: { color: palette.gray500 },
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
  deleteButtonFull: {
    width: "100%",
    borderRadius: scale(100),
    borderWidth: 1,
    borderColor: "#6781F5",
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: VerticalSpacing.sm,
  },
  deleteButtonText: {
    ...TextStyles.h6Medium,
    color: "#6781F5",
    textAlign: "center",
  },
  confirmContainer: {
    width: "100%",
    alignItems: "center",
    paddingVertical: VerticalSpacing.xs,
  },
  confirmTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
  },
  confirmSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginTop: VerticalSpacing.xs,
    textAlign: "center",
  },
  confirmButtons: {
    flexDirection: "row",
    marginTop: VerticalSpacing.md,
    gap: HorizontalSpacing.sm,
    width: "100%",
  },
  confirmButtonOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#6781F5",
    borderRadius: scale(100),
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonOutlineText: { ...TextStyles.h7Medium, color: "#6781F5" },
  confirmButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  confirmButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonFilledText: { ...TextStyles.h7Medium, color: palette.white },
});

export default AddEventModal;
