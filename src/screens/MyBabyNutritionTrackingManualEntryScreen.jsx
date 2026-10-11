// screens/MyBabyNutritionTrackingManualEntryScreen.js
// FIX 1: DatePickerColumn ve TimePickerColumn component dışına taşındı (picker yeniden yükleme sorunu çözüldü)
// FIX 2: İleri tarihli giriş engellendi
// FIX 3: toLocalISOString kullanıldı (UTC+3 saat farkı giderildi)
// FIX 4: Figma spesifikasyonlarına göre side button tasarımı güncellendi

import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Modal from "react-native-modal";
import Svg, { Path } from "react-native-svg";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import {
  toLocalISOString,
  validateNotFutureDatetime,
  validateTrackingDatetime,
} from "../utils/dateValidation";
import CustomButton from "../components/CustomButton";
import BabySelectorBar from "../components/BabySelectorBar";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";
import Warning from "../../assets/icons/Warning.svg";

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

// FIX 1: Component dışına taşındı — picker açıldığında yeniden yüklenme sorunu çözüldü
const DatePickerColumn = ({
  data,
  selectedValue,
  onValueChange,
  format,
  type,
}) => {
  const scrollViewRef = useRef(null);
  useEffect(() => {
    const index = data.findIndex((item) => item === selectedValue);
    if (index !== -1 && scrollViewRef.current)
      setTimeout(
        () =>
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
  }, [data, selectedValue]);
  const handleScroll = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (data[index] !== undefined && data[index] !== selectedValue)
      onValueChange(data[index]);
  };
  const getTextStyle = (isSelected) => {
    if (type === "day")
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
        type === "day" && styles.dayColumn,
        type === "month" && styles.monthColumn,
        type === "year" && styles.yearColumn,
      ]}
    >
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      >
        {data.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.pickerItem}
            onPress={() => {
              onValueChange(item);
              scrollViewRef.current?.scrollTo({
                y: index * ITEM_HEIGHT,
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

// FIX 1: Component dışına taşındı
const TimePickerColumn = ({ data, selectedValue, onValueChange, format }) => {
  const scrollViewRef = useRef(null);
  useEffect(() => {
    const index = data.findIndex((item) => item === selectedValue);
    if (index !== -1 && scrollViewRef.current)
      setTimeout(
        () =>
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
  }, [data, selectedValue]);
  const handleScroll = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (data[index] !== undefined && data[index] !== selectedValue)
      onValueChange(data[index]);
  };
  return (
    <View style={[styles.pickerColumn, styles.timeColumn]}>
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      >
        {data.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.pickerItem}
            onPress={() => {
              onValueChange(item);
              scrollViewRef.current?.scrollTo({
                y: index * ITEM_HEIGHT,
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

const MyBabyNutritionTrackingManualEntryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { babies, addManualBreastfeeding, getUnreadNotificationCount } =
    useAuth();
  const [selectedBabyId, setSelectedBabyId] = useState(
    route.params?.babyId || babies?.[0]?.id,
  );
  const babyId = selectedBabyId;

  useEffect(() => {
    if (route.params?.babyId && route.params.babyId !== selectedBabyId) {
      setSelectedBabyId(route.params.babyId);
    }
  }, [route.params?.babyId]);

  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [selectedSide, setSelectedSide] = useState(null);

  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);
  const [currentPickerType, setCurrentPickerType] = useState(null);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());
  const [isSaving, setIsSaving] = useState(false);

  // Custom Alert Modal States
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertModalTitle, setAlertModalTitle] = useState("");
  const [alertModalMessage, setAlertModalMessage] = useState("");
  const [pendingAlert, setPendingAlert] = useState(null);

  const showAlert = (title, message) => {
    setAlertModalTitle(title);
    setAlertModalMessage(message);
    setAlertModalVisible(true);
  };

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

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const formatDate = (date) =>
    date ? `${date.day} ${months[date.month]}, ${date.year}` : "";
  const formatTime = (time) =>
    time
      ? `${time.hour.toString().padStart(2, "0")}:${time.minute.toString().padStart(2, "0")}`
      : "";

  const openStartDatePicker = () => {
    const c = startDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(c.day);
    setTempMonth(c.month);
    setTempYear(c.year);
    setCurrentPickerType("startDate");
    setStartDatePickerVisible(true);
  };
  const openStartTimePicker = () => {
    const c = startTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(c.hour);
    setTempMinute(c.minute);
    setCurrentPickerType("startTime");
    setStartTimePickerVisible(true);
  };
  const openEndDatePicker = () => {
    const c = endDate ||
      startDate || {
        day: new Date().getDate(),
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
      };
    setTempDay(c.day);
    setTempMonth(c.month);
    setTempYear(c.year);
    setCurrentPickerType("endDate");
    setEndDatePickerVisible(true);
  };
  const openEndTimePicker = () => {
    const c = endTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(c.hour);
    setTempMinute(c.minute);
    setCurrentPickerType("endTime");
    setEndTimePickerVisible(true);
  };

  const handleConfirmDate = () => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const chosenDate = new Date(tempYear, tempMonth, tempDay);
    if (chosenDate > today) {
      setPendingAlert({
        title: "Geçersiz Tarih",
        message: "Gelecek tarihli kayıt eklenemez.",
      });
      if (currentPickerType === "startDate") {
        setStartDatePickerVisible(false);
      } else if (currentPickerType === "endDate") {
        setEndDatePickerVisible(false);
      }
      return;
    }

    const dateObj = { day: tempDay, month: tempMonth, year: tempYear };
    if (currentPickerType === "startDate") {
      setStartDate(dateObj);
      setStartDatePickerVisible(false);
    } else if (currentPickerType === "endDate") {
      setEndDate(dateObj);
      setEndDatePickerVisible(false);
    }
  };

  const handleConfirmTime = () => {
    const targetDate = currentPickerType === "startTime" ? startDate : endDate;
    if (targetDate) {
      const chosenDateTime = new Date(
        targetDate.year,
        targetDate.month,
        targetDate.day,
        tempHour,
        tempMinute,
      );
      if (chosenDateTime.getTime() > Date.now()) {
        setPendingAlert({
          title: "Geçersiz Saat",
          message: "Gelecek saatli kayıt eklenemez.",
        });
        if (currentPickerType === "startTime") {
          setStartTimePickerVisible(false);
        } else if (currentPickerType === "endTime") {
          setEndTimePickerVisible(false);
        }
        return;
      }
    }

    const timeObj = { hour: tempHour, minute: tempMinute };
    if (currentPickerType === "startTime") {
      setStartTime(timeObj);
      setStartTimePickerVisible(false);
    } else if (currentPickerType === "endTime") {
      setEndTime(timeObj);
      setEndTimePickerVisible(false);
    }
  };

  const getFullDateTime = (date, time) => {
    if (!date || !time) return null;
    return new Date(date.year, date.month, date.day, time.hour, time.minute);
  };

  const isFormValid =
    startDate && startTime && endDate && endTime && selectedSide && babyId;

  const handleManualEntry = async () => {
    try {
      if (!startDate || !startTime) {
        showAlert(
          "Eksik Bilgi",
          "Lütfen emzirme başlangıç tarihini ve saatini seçin.",
        );
        return;
      }

      if (!endDate || !endTime) {
        showAlert(
          "Eksik Bilgi",
          "Lütfen emzirme bitiş tarihini ve saatini seçin.",
        );
        return;
      }

      if (!selectedSide) {
        showAlert(
          "Eksik Bilgi",
          "Lütfen emzirme tarafını (Sol veya Sağ) seçin.",
        );
        return;
      }

      if (!babyId) {
        showAlert("Bebek Bulunamadı", "Lütfen bir bebek seçin.");
        return;
      }

      const startDateTime = getFullDateTime(startDate, startTime);
      const endDateTime = getFullDateTime(endDate, endTime);

      const startFutureError = validateNotFutureDatetime(startDateTime);
      if (startFutureError) {
        showAlert("Geçersiz Tarih", startFutureError);
        return;
      }

      const endFutureError = validateNotFutureDatetime(endDateTime);
      if (endFutureError) {
        showAlert("Geçersiz Tarih", endFutureError);
        return;
      }

      if (endDateTime <= startDateTime) {
        if (endDateTime.getTime() === startDateTime.getTime()) {
          showAlert(
            "Geçersiz Saat Aralığı",
            "Başlangıç ve bitiş zamanı aynı olamaz. Lütfen geçerli bir beslenme aralığı belirleyin.",
          );
        } else {
          showAlert(
            "Geçersiz Zaman Aralığı",
            "Bitiş zamanı, başlangıç zamanından önce olamaz.",
          );
        }
        return;
      }

      const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];
      const birthDate = currentBaby?.birthDate;
      if (birthDate) {
        const birthStartError = validateTrackingDatetime(startDateTime, birthDate);
        if (birthStartError) {
          showAlert("Geçersiz Tarih", birthStartError);
          return;
        }
        const birthEndError = validateTrackingDatetime(endDateTime, birthDate);
        if (birthEndError) {
          showAlert("Geçersiz Tarih", birthEndError);
          return;
        }
      }

      setIsSaving(true);

      const startedAt = toLocalISOString(startDateTime);
      const endedAt = toLocalISOString(endDateTime);
      const side = selectedSide.toUpperCase();

      const result = await addManualBreastfeeding(
        babyId,
        startedAt,
        endedAt,
        side,
      );

      if (result.success) {
        navigation.goBack();
      } else {
        showAlert(
          "Kayıt Başarısız",
          result?.error || "Bir hata oluştu. Lütfen tekrar deneyin.",
        );
      }
    } catch (error) {
      showAlert(
        "Beklenmeyen Hata",
        "Bir sorun oluştu. Lütfen tekrar deneyin.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const getDaysInMonth = (month, year) =>
    new Date(year, month + 1, 0).getDate();
  const days = generateArray(1, getDaysInMonth(tempMonth, tempYear));
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2,
  );
  const hours = generateArray(0, 23);
  const minutes = generateArray(0, 59);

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
              testID="nutrition_manual_title"
              accessibilityLabel="nutrition_manual_title"
              style={styles.headerTitle}
            >
              Beslenme Takibi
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={styles.pageTitle}>Geçmiş Emzirme Girişi</Text>
          <BabySelectorBar
            babies={babies}
            selectedBabyId={selectedBabyId}
            onSelectBaby={(id) => setSelectedBabyId(id)}
            testIDPrefix="nutrition_manual_baby"
          />
          <BreastfeedingIconEmpty width={scale(105)} height={scale(105)} />

          {/* FIX 4: Figma spesine göre "Hangi Göğüs?" label + Sol/Sağ butonları */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Hangi Göğüs?</Text>
            <View style={styles.sideSelectionRow}>
              {/* SOL — Aktif durumu: fill #768CEF, stroke içten #CCD6FF 2px, shadow, text beyaz */}
              <TouchableOpacity
                testID="nutrition_manual_side_left_button"
                accessibilityLabel="nutrition_manual_side_left_button"
                style={[
                  styles.sideButton,
                  selectedSide === "left"
                    ? styles.sideButtonActive
                    : styles.sideButtonInactive,
                ]}
                onPress={() => setSelectedSide("left")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.sideButtonText,
                    selectedSide === "left"
                      ? styles.sideButtonTextActive
                      : styles.sideButtonTextInactive,
                  ]}
                >
                  Sol
                </Text>
              </TouchableOpacity>

              {/* SAĞ — Pasif durumu: bg #F0F3FF, text #363F48, stroke/shadow yok */}
              <TouchableOpacity
                testID="nutrition_manual_side_right_button"
                accessibilityLabel="nutrition_manual_side_right_button"
                style={[
                  styles.sideButton,
                  selectedSide === "right"
                    ? styles.sideButtonActive
                    : styles.sideButtonInactive,
                ]}
                onPress={() => setSelectedSide("right")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.sideButtonText,
                    selectedSide === "right"
                      ? styles.sideButtonTextActive
                      : styles.sideButtonTextInactive,
                  ]}
                >
                  Sağ
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Emzirme Başlangıç Zamanı</Text>
            <View style={styles.selectorRow}>
              <TouchableOpacity
                testID="nutrition_manual_start_date_button"
                accessibilityLabel="nutrition_manual_start_date_button"
                style={[styles.selectorButton, styles.halfSelector]}
                onPress={openStartDatePicker}
                activeOpacity={0.7}
              >
                <CalendarIcon size={scale(20)} color={palette.gray300} />
                <Text
                  style={[
                    styles.selectorText,
                    formatDate(startDate) && styles.selectorTextFilled,
                  ]}
                >
                  {formatDate(startDate) || "Tarih Seçin"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="nutrition_manual_start_time_button"
                accessibilityLabel="nutrition_manual_start_time_button"
                style={[styles.selectorButton, styles.halfSelector]}
                onPress={openStartTimePicker}
                activeOpacity={0.7}
              >
                <ClockIcon size={scale(20)} color={palette.gray300} />
                <Text
                  style={[
                    styles.selectorText,
                    formatTime(startTime) && styles.selectorTextFilled,
                  ]}
                >
                  {formatTime(startTime) || "Saat Seçin"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Emzirme Bitiş Zamanı</Text>
            <View style={styles.selectorRow}>
              <TouchableOpacity
                testID="nutrition_manual_end_date_button"
                accessibilityLabel="nutrition_manual_end_date_button"
                style={[styles.selectorButton, styles.halfSelector]}
                onPress={openEndDatePicker}
                activeOpacity={0.7}
              >
                <CalendarIcon size={scale(20)} color={palette.gray300} />
                <Text
                  style={[
                    styles.selectorText,
                    formatDate(endDate) && styles.selectorTextFilled,
                  ]}
                >
                  {formatDate(endDate) || "Tarih Seçin"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="nutrition_manual_end_time_button"
                accessibilityLabel="nutrition_manual_end_time_button"
                style={[styles.selectorButton, styles.halfSelector]}
                onPress={openEndTimePicker}
                activeOpacity={0.7}
              >
                <ClockIcon size={scale(20)} color={palette.gray300} />
                <Text
                  style={[
                    styles.selectorText,
                    formatTime(endTime) && styles.selectorTextFilled,
                  ]}
                >
                  {formatTime(endTime) || "Saat Seçin"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomButtonContainer}>
        <CustomButton
          testID="nutrition_manual_save_button"
          accessibilityLabel="nutrition_manual_save_button"
          title={isSaving ? "Kaydediliyor..." : "Emzirme Girişi Yap"}
          onPress={handleManualEntry}
          variant={isFormValid && !isSaving ? "active" : "disabled"}
          style={styles.submitButton}
          textStyle={styles.submitButtonText}
          disabled={isSaving}
        />
      </View>

      <Modal
        isVisible={isStartDatePickerVisible || isEndDatePickerVisible}
        statusBarTranslucent
        onBackdropPress={() => {
          setStartDatePickerVisible(false);
          setEndDatePickerVisible(false);
        }}
        onBackButtonPress={() => {
          setStartDatePickerVisible(false);
          setEndDatePickerVisible(false);
        }}
        onModalHide={() => {
          if (pendingAlert) {
            const alertToTrigger = pendingAlert;
            setPendingAlert(null);
            setTimeout(() => {
              showAlert(alertToTrigger.title, alertToTrigger.message);
            }, 100);
          }
        }}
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
            testID="nutrition_manual_date_picker_title"
            accessibilityLabel="nutrition_manual_date_picker_title"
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
                format={(val) => val.toString().padStart(2, "0")}
                type="day"
              />
              <DatePickerColumn
                data={generateArray(0, 11)}
                selectedValue={tempMonth}
                onValueChange={setTempMonth}
                format={(val) => months[val]}
                type="month"
              />
              <DatePickerColumn
                data={years}
                selectedValue={tempYear}
                onValueChange={setTempYear}
                format={(val) => val.toString()}
                type="year"
              />
            </View>
          </View>
          <CustomButton
            testID="nutrition_manual_date_picker_save_button"
            accessibilityLabel="nutrition_manual_date_picker_save_button"
            title="Kaydet"
            variant="active"
            onPress={handleConfirmDate}
            style={styles.saveButton}
            textStyle={styles.saveButtonText}
          />
        </View>
      </Modal>

      <Modal
        isVisible={isStartTimePickerVisible || isEndTimePickerVisible}
        statusBarTranslucent
        onBackdropPress={() => {
          setStartTimePickerVisible(false);
          setEndTimePickerVisible(false);
        }}
        onBackButtonPress={() => {
          setStartTimePickerVisible(false);
          setEndTimePickerVisible(false);
        }}
        onModalHide={() => {
          if (pendingAlert) {
            const alertToTrigger = pendingAlert;
            setPendingAlert(null);
            setTimeout(() => {
              showAlert(alertToTrigger.title, alertToTrigger.message);
            }, 100);
          }
        }}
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
            testID="nutrition_manual_time_picker_title"
            accessibilityLabel="nutrition_manual_time_picker_title"
            style={styles.modalTitle}
          >
            Saat Seç
          </Text>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerSelector} />
            <View style={styles.timePickersRow}>
              <TimePickerColumn
                data={hours}
                selectedValue={tempHour}
                onValueChange={setTempHour}
                format={(val) => val.toString().padStart(2, "0")}
              />
              <Text style={styles.timeSeparator}>:</Text>
              <TimePickerColumn
                data={minutes}
                selectedValue={tempMinute}
                onValueChange={setTempMinute}
                format={(val) => val.toString().padStart(2, "0")}
              />
            </View>
          </View>
          <CustomButton
            testID="nutrition_manual_time_picker_save_button"
            accessibilityLabel="nutrition_manual_time_picker_save_button"
            title="Kaydet"
            variant="active"
            onPress={handleConfirmTime}
            style={styles.saveButton}
            textStyle={styles.saveButtonText}
          />
        </View>
      </Modal>

      {/* Modern UI/UX Alert / Warning Modal */}
      <Modal
        isVisible={alertModalVisible}
        statusBarTranslucent
        onBackdropPress={() => setAlertModalVisible(false)}
        onBackButtonPress={() => setAlertModalVisible(false)}
        style={styles.centerModal}
        backdropOpacity={0.56}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver
      >
        <View style={styles.alertModalContent}>
          <View style={styles.warningIconContainer}>
            <Warning width={scale(48)} height={scale(48)} />
          </View>
          <Text
            testID="nutrition_manual_alert_title"
            accessibilityLabel="nutrition_manual_alert_title"
            style={styles.alertModalTitle}
          >
            {alertModalTitle}
          </Text>
          <Text
            testID="nutrition_manual_alert_message"
            accessibilityLabel="nutrition_manual_alert_message"
            style={styles.alertModalSubtitle}
          >
            {alertModalMessage}
          </Text>
          <View style={styles.alertModalButtonWrapper}>
            <TouchableOpacity
              testID="nutrition_manual_alert_confirm_button"
              accessibilityLabel="nutrition_manual_alert_confirm_button"
              style={styles.alertModalConfirmButton}
              onPress={() => setAlertModalVisible(false)}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={["#6781F5", "#54A2FE"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.alertModalConfirmGradient}
              >
                <Text style={styles.alertModalConfirmButtonText}>Tamam</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabyNutritionTrackingManualEntryScreen;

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
  backButton: { width: scale(40), alignItems: "flex-start" },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  content: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
    alignItems: "center",
    gap: VerticalGap.xl,
  },
  pageTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  inputSection: { width: "100%" },

  // FIX 4: Label — h7Medium, gray500 (Figma: "Hangi Göğüs?")
  inputLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
  },

  sideSelectionRow: { flexDirection: "row", gap: Gap.md },

  // Ortak base stil
  sideButton: {
    flex: 1,
    height: verticalScale(44),
    borderRadius: scale(200), // Figma: corner radius 200 (tam yuvarlak)
    alignItems: "center",
    justifyContent: "center",
  },

  // FIX 4: Aktif buton — fill #768CEF, inside stroke #CCD6FF 2px, drop shadow
  sideButtonActive: {
    backgroundColor: "#768CEF",
    borderWidth: 2,
    borderColor: "#CCD6FF",
    // React Native'de "inside" stroke olmadığı için borderWidth kullanıyoruz.
    // Drop shadow (iOS + Android):
    shadowColor: "#9198D4",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 16, // Figma blur:32 → RN shadowRadius ≈ blur/2
    elevation: 6, // Android
  },

  // FIX 4: Pasif buton — bg #F0F3FF, stroke #CCD6FF inside 2px (Figma spesi)
  sideButtonInactive: {
    backgroundColor: "#F0F3FF",
    borderWidth: 2,
    borderColor: "#CCD6FF",
    shadowOpacity: 0,
    elevation: 0,
  },

  // Ortak text stili
  sideButtonText: {
    ...TextStyles.h6Medium,
  },

  // FIX 4: Aktif text — beyaz
  sideButtonTextActive: {
    color: "#FFFFFF",
  },

  // FIX 4: Pasif text — #363F48 (gray500)
  sideButtonTextInactive: {
    color: "#363F48",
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
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: { color: palette.gray500 },
  bottomButtonContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    backgroundColor: palette.white,
  },
  submitButton: { marginBottom: VerticalSpacing.md, width: "100%" },
  submitButtonText: { ...TextStyles.h6Medium, color: palette.white },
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
    marginBottom: VerticalSpacing.xl,
    paddingBottom: VerticalSpacing.xs,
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
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
  },
  alertModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: HorizontalSpacing.xl,
    width: "100%",
    alignItems: "center",
  },
  warningIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  alertModalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  alertModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
    lineHeight: 20,
  },
  alertModalButtonWrapper: {
    width: "100%",
  },
  alertModalConfirmButton: {
    width: "100%",
    height: verticalScale(44),
  },
  alertModalConfirmGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  alertModalConfirmButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
});
