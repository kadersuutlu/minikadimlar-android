// screens/MyBabyHealthTrackingDetailScreen.js
// FIX 1: handleSave → doğum tarihinden önceki tarih seçimi engellendi (frontend validasyon)
// FIX 2: parseLocalDate helper eklendi — tarih gösteriminde UTC kayması düzeltildi
// FIX 3: İLERİ TARİH/SAAT ENGELİ — tüm tipler için ileri tarih, medicine için ileri saat engellendi

import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Modal from "react-native-modal";
import Svg, { Path } from "react-native-svg";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";
import { scale, verticalScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import BabySelectorBar from "../components/BabySelectorBar";
import AppAlertModal from "../components/AppAlertModal";

import {
  toLocalISOString,
  validateTrackingDate,
  validateNotFutureDatetime,
} from "../utils/dateValidation";

import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ToothIcon from "../../assets/icons/ToothIconBackground.svg";
import ThermometerIcon from "../../assets/icons/ThermometerIconBackground.svg";
import SyringeIcon from "../../assets/icons/SyringeIconBackground.svg";
import PillIcon from "../../assets/icons/PillIconBackground.svg";

const CalendarIcon = ({ size = 20, color = "#868C91" }) => (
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

const ClockIcon = ({ size = 20, color = "#868C91" }) => (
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

const ITEM_HEIGHT = verticalScale(50);
const VISIBLE_ITEMS = 3;

const DatePickerColumn = ({
  data,
  selectedValue,
  onValueChange,
  format,
  colType,
}) => {
  const scrollRef = useRef(null);
  useEffect(() => {
    const idx = data.findIndex((i) => i === selectedValue);
    if (idx !== -1 && scrollRef.current)
      setTimeout(
        () =>
          scrollRef.current?.scrollTo({
            y: idx * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
  }, [data, selectedValue]);
  const onScroll = (e) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (data[idx] !== undefined && data[idx] !== selectedValue)
      onValueChange(data[idx]);
  };
  const getTextStyle = (isSelected) => {
    if (colType === "day")
      return isSelected
        ? styles.dateDayTextSelected
        : styles.dateDayTextUnselected;
    return isSelected
      ? styles.dateMonthYearTextSelected
      : styles.dateMonthYearTextUnselected;
  };
  return (
    <View
      style={[
        styles.pickerColumn,
        colType === "day" && styles.dayColumn,
        colType === "month" && styles.monthColumn,
        colType === "year" && styles.yearColumn,
      ]}
    >
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={onScroll}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      >
        {data.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={styles.pickerItem}
            onPress={() => {
              onValueChange(item);
              scrollRef.current?.scrollTo({
                y: i * ITEM_HEIGHT,
                animated: true,
              });
            }}
          >
            <Text style={getTextStyle(item === selectedValue)}>
              {format ? format(item) : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const TimePickerColumn = ({ data, selectedValue, onValueChange, format }) => {
  const scrollRef = useRef(null);
  useEffect(() => {
    const idx = data.findIndex((i) => i === selectedValue);
    if (idx !== -1 && scrollRef.current)
      setTimeout(
        () =>
          scrollRef.current?.scrollTo({
            y: idx * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
  }, [data, selectedValue]);
  const onScroll = (e) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (data[idx] !== undefined && data[idx] !== selectedValue)
      onValueChange(data[idx]);
  };
  return (
    <View style={[styles.pickerColumn, styles.timeColumn]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={onScroll}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      >
        {data.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={styles.pickerItem}
            onPress={() => {
              onValueChange(item);
              scrollRef.current?.scrollTo({
                y: i * ITEM_HEIGHT,
                animated: true,
              });
            }}
          >
            <Text
              style={
                item === selectedValue
                  ? styles.timeTextSelected
                  : styles.timeTextUnselected
              }
            >
              {format ? format(item) : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const MyBabyHealthTrackingDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { type, babyId: routeBabyId } = route.params;

  const {
    addHealthRecord,
    addReminder,
    babies,
    getUnreadNotificationCount,
  } = useAuth();
  const [selectedBabyId, setSelectedBabyId] = useState(
    routeBabyId || babies?.[0]?.id,
  );
  const babyId = selectedBabyId;

  useEffect(() => {
    if (routeBabyId && routeBabyId !== selectedBabyId) {
      setSelectedBabyId(routeBabyId);
    }
  }, [routeBabyId]);

  const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [notes, setNotes] = useState("");
  const [isNotesFocused, setIsNotesFocused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Uygulama içi uyarı popup'ı (native Alert yerine — HEALTH-013).
  // afterHide: popup tamamen kapandıktan sonra çalışır (ör. başarıda geri dön).
  const [alertState, setAlertState] = useState({
    visible: false,
    title: "",
    message: "",
    variant: "warning",
    afterHide: null,
  });
  const showAlert = (title, message, options = {}) =>
    setAlertState({
      visible: true,
      title,
      message,
      variant: options.variant || "warning",
      afterHide: options.afterHide || null,
    });
  const hideAlert = () => setAlertState((s) => ({ ...s, visible: false }));
  const handleAlertHidden = () => {
    const action = alertState.afterHide;
    setAlertState((s) => ({ ...s, afterHide: null }));
    action?.();
  };

  const notesInputRef = useRef(null);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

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

  const getConfig = () => {
    switch (type) {
      case "tooth":
        return {
          title: "Bebeğimin Dişi Çıktı",
          subtitle: "Diş Çıkarma Zamanı",
          placeholder:
            "Bebeğinizin diş çıkarması ile ilgili detayları buraya ekleyebilirsiniz.",
          icon: <ToothIcon width={scale(93)} height={scale(93)} />,
        };
      case "fever":
        return {
          title: "Bebeğimin Ateşi Çıktı",
          subtitle: "Ateş Çıkma Zamanı",
          placeholder: "Bebeğinizin ateş ölçülerini buraya ekleyebilirsiniz.",
          icon: <ThermometerIcon width={scale(93)} height={scale(93)} />,
        };
      case "vaccine":
        return {
          title: "Bebeğim Aşı Oldu",
          subtitle: "Aşı Zamanı",
          placeholder:
            "Bebeğinizin aşısıyla ilgili detayları buraya ekleyebilirsiniz.",
          icon: <SyringeIcon width={scale(93)} height={scale(93)} />,
        };
      case "medicine":
        return {
          title: "Bebeğimin İlaçları",
          subtitle: "İlaç Zamanı",
          placeholder:
            "Bebeğinizin ilacıyla ilgili detayları buraya ekleyebilirsiniz.",
          icon: <PillIcon width={scale(93)} height={scale(93)} />,
        };
      default:
        return {
          title: "Sağlık Takibi",
          subtitle: "",
          placeholder: "",
          icon: null,
        };
    }
  };

  const config = getConfig();
  const isMedicineType = type === "medicine";
  const screenPrefix = `health_detail_${type}`;

  // ====================================
  // BACKEND
  // ====================================

  const handleSave = async () => {
    if (!isFormValid()) {
      showAlert("Eksik Bilgi", "Lütfen gerekli alanları doldurun.");
      return;
    }

    const dateStr = `${selectedDate.year}-${String(selectedDate.month + 1).padStart(2, "0")}-${String(selectedDate.day).padStart(2, "0")}`;



    // Gelecek gün + doğum tarihi öncesi kontrolü (validateTrackingDate)
    const validationError = validateTrackingDate(
      dateStr,
      currentBaby?.birthDate,
    );
    if (validationError) {
      showAlert("Geçersiz Tarih", validationError);
      return;
    }

    const dateObj = new Date(
      selectedDate.year,
      selectedDate.month,
      selectedDate.day,
      isMedicineType ? selectedTime.hour : 0,
      isMedicineType ? selectedTime.minute : 0,
    );

    // İlaç kaydında saat de seçilir: bugün + gelecek saat de engellenir
    const futureError = validateNotFutureDatetime(dateObj);
    if (futureError) {
      showAlert("Geçersiz Tarih", futureError);
      return;
    }

    setIsSaving(true);

    const trackingDate = toLocalISOString(dateObj);
    const result = await addHealthRecord(
      babyId,
      type,
      trackingDate,
      notes.trim(),
    );

    if (result.success) {
      // ✅ Aşı / İlaç içeriklerinin bildirim sistemine (Reminder) entegrasyonu (SADECE gelecek vakitler için)
      if ((type === "medicine" || type === "vaccine") && dateObj > new Date()) {
        try {
          const reminderTitle =
            type === "medicine"
              ? notes.trim()
                ? `İlaç: ${notes.trim()}`
                : "Bebeğim ilaca başladı"
              : notes.trim()
                ? `Aşı: ${notes.trim()}`
                : "Bebeğim aşı oldu";

          await addReminder({
            babyId,
            title: reminderTitle,
            dateIso: trackingDate,
            note: notes.trim(),
          });
        } catch (remErr) {
          console.warn("⚠️ Takvim hatırlatıcısı oluşturulamadı:", remErr);
        }
      }

      setIsSaving(false);
      showAlert("Başarılı", "Sağlık kaydı başarıyla kaydedildi.", {
        variant: "success",
        afterHide: () => navigation.goBack(),
      });
    } else {
      setIsSaving(false);
      showAlert(
        "Kayıt Başarısız",
        result?.error ||
          "Sağlık kaydı eklenirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  // ====================================
  // HELPERS
  // ====================================

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const formatDate = (date) =>
    date
      ? `${date.day.toString().padStart(2, "0")} ${months[date.month]} ${date.year}`
      : "";

  const formatTime = (time) =>
    time
      ? `${time.hour.toString().padStart(2, "0")}:${time.minute.toString().padStart(2, "0")}`
      : "";

  const openDatePicker = () => {
    const c = selectedDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(c.day);
    setTempMonth(c.month);
    setTempYear(c.year);
    setDatePickerVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  const openTimePicker = () => {
    const c = selectedTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(c.hour);
    setTempMinute(c.minute);
    setTimePickerVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  const handleConfirmDate = () => {
    setSelectedDate({ day: tempDay, month: tempMonth, year: tempYear });
    setDatePickerVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const handleConfirmTime = () => {
    setSelectedTime({ hour: tempHour, minute: tempMinute });
    setTimePickerVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const handleCloseModal = () => {
    setDatePickerVisible(false);
    setTimePickerVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const isFormValid = () =>
    isMedicineType
      ? selectedDate &&
        selectedTime &&
        notes.trim() !== "" &&
        babyId &&
        !isSaving
      : selectedDate && notes.trim() !== "" && babyId && !isSaving;

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const days = generateArray(1, new Date(tempYear, tempMonth + 1, 0).getDate());
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2,
  );
  const hoursArr = generateArray(0, 23);
  const minutesArr = generateArray(0, 59);

  // ====================================
  // RENDER
  // ====================================

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <ArrowLeft width={scale(24)} height={scale(24)} />
            </TouchableOpacity>
            <Text
              testID={`${screenPrefix}_title`}
              accessibilityLabel={`${screenPrefix}_title`}
              style={styles.headerMainTitle}
            >
              Sağlık Takibi
            </Text>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={handleNotificationPress}
            >
              <View style={{ position: "relative" }}>
                <Notification width={scale(32)} height={scale(32)} />
                {getUnreadNotificationCount() > 0 && (
                  <LinearGradient
                    colors={palette.gradients.gradient1}
                    style={styles.notificationBadge}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.titleSection}>
        <Text style={styles.pageTitle} numberOfLines={1}>
          {config.title}
        </Text>
      </View>

      <BabySelectorBar
        babies={babies}
        selectedBabyId={selectedBabyId}
        onSelectBaby={(id) => setSelectedBabyId(id)}
        testIDPrefix="health_detail_baby"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <View style={styles.topSection}>
              <View style={styles.iconContainer}>{config.icon}</View>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>{config.subtitle}</Text>
              {isMedicineType ? (
                <View style={styles.selectorRow}>
                  <TouchableOpacity
                    testID={`${screenPrefix}_date_button`}
                    accessibilityLabel={`${screenPrefix}_date_button`}
                    style={[styles.selectorButton, styles.halfSelector]}
                    onPress={openDatePicker}
                    activeOpacity={0.7}
                  >
                    <CalendarIcon size={scale(20)} color={palette.gray300} />
                    <Text
                      style={[
                        styles.selectorText,
                        formatDate(selectedDate) && styles.selectorTextFilled,
                      ]}
                    >
                      {formatDate(selectedDate) || "Tarih Seçin"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID={`${screenPrefix}_time_button`}
                    accessibilityLabel={`${screenPrefix}_time_button`}
                    style={[styles.selectorButton, styles.halfSelector]}
                    onPress={openTimePicker}
                    activeOpacity={0.7}
                  >
                    <ClockIcon size={scale(20)} color={palette.gray300} />
                    <Text
                      style={[
                        styles.selectorText,
                        formatTime(selectedTime) && styles.selectorTextFilled,
                      ]}
                    >
                      {formatTime(selectedTime) || "Saat Seçin"}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  testID={`${screenPrefix}_date_button`}
                  accessibilityLabel={`${screenPrefix}_date_button`}
                  style={[styles.selectorButton, styles.fullSelector]}
                  onPress={openDatePicker}
                  activeOpacity={0.7}
                >
                  <CalendarIcon size={scale(20)} color={palette.gray300} />
                  <Text
                    style={[
                      styles.selectorText,
                      formatDate(selectedDate) && styles.selectorTextFilled,
                    ]}
                  >
                    {formatDate(selectedDate) || "Tarih Seçin"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={styles.inputSection}
              onPress={() => notesInputRef.current?.focus()}
              activeOpacity={1}
            >
              <Text style={styles.inputLabel}>Notlarınız</Text>
              <TextInput
                testID={`${screenPrefix}_notes_input`}
                accessibilityLabel={`${screenPrefix}_notes_input`}
                ref={notesInputRef}
                style={[
                  styles.textAreaInput,
                  isNotesFocused && styles.textAreaInputFocused,
                ]}
                value={notes}
                onChangeText={setNotes}
                onFocus={() => setIsNotesFocused(true)}
                onBlur={() => setIsNotesFocused(false)}
                placeholder={config.placeholder}
                placeholderTextColor={palette.gray300}
                multiline
                maxLength={200}
                textAlignVertical="top"
                autoCorrect={false}
                autoCapitalize="none"
              />
              <Text style={styles.charCount}>{notes.length}/200</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID={`${screenPrefix}_save_button`}
              accessibilityLabel={`${screenPrefix}_save_button`}
              style={styles.addButton}
              onPress={handleSave}
              disabled={!isFormValid()}
              activeOpacity={isFormValid() ? 0.8 : 1}
            >
              <LinearGradient
                colors={
                  isFormValid()
                    ? palette.gradients.gradient1
                    : ["#A3B2F5", "#A3C9F5"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.mainButtonGradient}
              >
                <Text style={styles.mainButtonText}>
                  {isSaving ? "Kaydediliyor..." : "Kaydet"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        isVisible={isDatePickerVisible}
        statusBarTranslucent
        onBackdropPress={handleCloseModal}
        onBackButtonPress={handleCloseModal}
        style={styles.modal}
        backdropOpacity={0.56}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        useNativeDriver
        hideModalContentWhileAnimating
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text
            testID={`${screenPrefix}_date_picker_title`}
            accessibilityLabel={`${screenPrefix}_date_picker_title`}
            style={styles.modalTitle}
          >
            Tarih Seç
          </Text>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerSelector} />
            <View style={styles.pickersRow}>
              <DatePickerColumn
                data={days}
                selectedValue={tempDay}
                onValueChange={setTempDay}
                format={(v) => v.toString().padStart(2, "0")}
                colType="day"
              />
              <DatePickerColumn
                data={generateArray(0, 11)}
                selectedValue={tempMonth}
                onValueChange={setTempMonth}
                format={(v) => months[v]}
                colType="month"
              />
              <DatePickerColumn
                data={years}
                selectedValue={tempYear}
                onValueChange={setTempYear}
                format={(v) => v.toString()}
                colType="year"
              />
            </View>
          </View>
          <TouchableOpacity
            testID={`${screenPrefix}_date_picker_save_button`}
            accessibilityLabel={`${screenPrefix}_date_picker_save_button`}
            style={styles.saveButton}
            onPress={handleConfirmDate}
          >
            <LinearGradient
              colors={palette.gradients.gradient1}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButtonGradient}
            >
              <Text style={styles.saveButtonText}>Kaydet</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>

      {isMedicineType && (
        <Modal
          isVisible={isTimePickerVisible}
          statusBarTranslucent
          onBackdropPress={handleCloseModal}
          onBackButtonPress={handleCloseModal}
          style={styles.modal}
          backdropOpacity={0.56}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text
              testID={`${screenPrefix}_time_picker_title`}
              accessibilityLabel={`${screenPrefix}_time_picker_title`}
              style={styles.modalTitle}
            >
              Saat Seç
            </Text>
            <View style={styles.pickerContainer}>
              <View style={styles.pickerSelector} />
              <View style={styles.timePickersRow}>
                <TimePickerColumn
                  data={hoursArr}
                  selectedValue={tempHour}
                  onValueChange={setTempHour}
                  format={(v) => v.toString().padStart(2, "0")}
                />
                <Text style={styles.timeSeparator}>:</Text>
                <TimePickerColumn
                  data={minutesArr}
                  selectedValue={tempMinute}
                  onValueChange={setTempMinute}
                  format={(v) => v.toString().padStart(2, "0")}
                />
              </View>
            </View>
            <TouchableOpacity
              testID={`${screenPrefix}_time_picker_save_button`}
              accessibilityLabel={`${screenPrefix}_time_picker_save_button`}
              style={styles.saveButton}
              onPress={handleConfirmTime}
            >
              <LinearGradient
                colors={palette.gradients.gradient1}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveButtonGradient}
              >
                <Text style={styles.saveButtonText}>Kaydet</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Modal>
      )}

      <AppAlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        variant={alertState.variant}
        onClose={hideAlert}
        onModalHide={handleAlertHidden}
        testIDPrefix={screenPrefix}
      />
    </View>
  );
};

export default MyBabyHealthTrackingDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.white },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.xl,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: { width: scale(40) },
  headerMainTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { width: scale(40), alignItems: "flex-end" },
  titleSection: {
    paddingTop: VerticalSpacing["2xl"],
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
    alignItems: "center",
  },
  pageTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingBottom: VerticalSpacing["3xl"] },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
  },
  topSection: { alignItems: "center", marginBottom: VerticalSpacing["2xl"] },
  iconContainer: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: "#F8F4FF",
    alignItems: "center",
    justifyContent: "center",
  },
  inputSection: { marginTop: VerticalSpacing.md },
  inputLabel: {
    marginBottom: VerticalSpacing.xs,
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },
  selectorRow: { flexDirection: "row", gap: Gap.md },
  selectorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Gap.sm,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    backgroundColor: palette.white,
  },
  halfSelector: { flex: 1 },
  fullSelector: { width: "100%" },
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: { color: palette.gray500 },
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
  textAreaInputFocused: { borderColor: palette.blue500, borderWidth: 1 },
  charCount: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: VerticalSpacing.xs,
  },
  addButton: { marginTop: VerticalSpacing["2xl"] },
  mainButtonGradient: {
    paddingVertical: VerticalSpacing.md,
    borderRadius: scale(100),
    alignItems: "center",
  },
  mainButtonText: { ...TextStyles.h6Medium, color: palette.white },
  modal: { justifyContent: "flex-end", margin: 0 },
  modalContent: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom:
      Platform.OS === "ios" ? VerticalSpacing["2xl"] : VerticalSpacing.xl,
  },
  modalHandle: {
    width: scale(62),
    height: verticalScale(5),
    backgroundColor: palette.gray500,
    borderRadius: scale(2.5),
    alignSelf: "center",
    marginBottom: VerticalSpacing.md,
  },
  modalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
    marginBottom: VerticalSpacing["2xl"],
    paddingBottom: VerticalSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: VerticalSpacing["2xl"],
  },
  pickerSelector: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: palette.gray50 || "#F3F4F6",
    borderRadius: scale(8),
    zIndex: 0,
  },
  pickersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  timePickersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  pickerColumn: { flex: 1, height: "100%" },
  dayColumn: { flex: 0.8 },
  monthColumn: { flex: 1.2 },
  yearColumn: { flex: 1 },
  timeColumn: { flex: 1, maxWidth: scale(80) },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  dateDayTextUnselected: { ...TextStyles.h7Medium, color: palette.gray200 },
  dateDayTextSelected: { ...TextStyles.h6Medium, color: palette.gray500 },
  dateMonthYearTextUnselected: {
    ...TextStyles.h6Medium,
    color: palette.gray200,
  },
  dateMonthYearTextSelected: { ...TextStyles.h5Medium, color: palette.gray500 },
  timeTextUnselected: { ...TextStyles.h4Regular, color: palette.gray300 },
  timeTextSelected: { ...TextStyles.h2Medium, color: palette.gray500 },
  timeSeparator: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
    marginHorizontal: HorizontalSpacing.xs,
  },
  saveButton: { marginTop: VerticalSpacing.xs },
  saveButtonGradient: {
    paddingVertical: VerticalSpacing.md,
    borderRadius: scale(100),
    alignItems: "center",
  },
  saveButtonText: { ...TextStyles.h6Medium, color: palette.white },
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
