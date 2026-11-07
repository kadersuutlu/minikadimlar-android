// screens/MyBabySleepTrackingLoginSleepScreen.js
// FIX 1: Çakışma kontrolü seçilen tarihe göre yapılıyor
// FIX 2: DatePickerColumn ve TimePickerColumn component dışına taşındı (her render'da unmount/mount sorunu çözüldü)
// FIX 3: İleri tarihli giriş engellendi
// FIX 4: toLocalISOString kullanıldı (UTC+3 saat farkı giderildi)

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
  Modal as RNModal,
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
import {
  toLocalISOString,
  validateNotFutureDatetime,
  validateTrackingDatetime,
} from "../utils/dateValidation";
import CustomButton from "../components/CustomButton";
import BabySelectorBar from "../components/BabySelectorBar";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";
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

// FIX 2: Component dışına taşındı — artık her render'da yeniden oluşturulmuyor
// Bu fix, picker açıldığında "yeniden yükleniyor" sorununu çözüyor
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
    if (index !== -1 && scrollViewRef.current) {
      setTimeout(
        () =>
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
    }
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

// FIX 2: Component dışına taşındı
const TimePickerColumn = ({ data, selectedValue, onValueChange, format }) => {
  const scrollViewRef = useRef(null);
  useEffect(() => {
    const index = data.findIndex((item) => item === selectedValue);
    if (index !== -1 && scrollViewRef.current) {
      setTimeout(
        () =>
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          }),
        100,
      );
    }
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

const MyBabySleepTrackingLoginSleepScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    addManualSleepTracking,
    getSleepTrackingByDate,
    getUnreadNotificationCount,
  } = useAuth();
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

  const [sleepRecords, setSleepRecords] = useState([]);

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

  const parseLocalDateTime = (dateString) => {
    if (!dateString) return null;
    if (typeof dateString !== "string") {
      return dateString instanceof Date ? dateString : new Date(dateString);
    }
    if (dateString.endsWith("Z")) {
      return new Date(dateString);
    }
    const withoutTz = dateString.replace(/[+-]\d{2}:?\d{2}$/, "").trim();
    const [datePart, timePart] = withoutTz.split(/[T ]/);
    if (!datePart) return new Date(dateString);
    const [year, month, day] = datePart.split("-").map(Number);
    if (!year || !month || !day) return new Date(dateString);
    if (timePart) {
      const timeParts = timePart.split(":").map((v) => parseInt(v, 10) || 0);
      return new Date(
        year,
        month - 1,
        day,
        timeParts[0] || 0,
        timeParts[1] || 0,
        timeParts[2] || 0,
      );
    }
    return new Date(year, month - 1, day, 0, 0, 0);
  };

  // Bug 37 kök nedeni: bu effect önceden SADECE getSleepTracking(babyId) (tarih
  // filtresiz, bebeğin TÜM geçmişi) çağırıyordu ve yanıtı yalnızca TEK bir sarmalama
  // biçimini ({records:[{data:[...]}]}) varsayarak açıyordu. Backend farklı bir
  // biçimde (düz dizi / {data:[...]} / {content:[...]}) döndürdüğünde bu varsayım
  // sessizce yanlış veri üretebiliyor (örn. unwrap edilmemiş sarmalayıcı nesnenin
  // kendisi "kayıt" sanılabiliyor) ve `records.length === 0` kontrolü true
  // olmadığı için güvenilir, tarihe göre filtrelenen getSleepTrackingByDate'e HİÇ
  // düşülmüyordu — böylece çakışma kontrolü gerçekte var olmayan "kayıtlar" üstünden
  // çalışıp her girişte yanlış "çakışma" uyarısı gösterebiliyordu.
  // Çözüm: Growth ekranındaki normalizeRecords ile aynı, yanıt biçiminden bağımsız
  // ayrıştırma + yalnızca başlangıç/bitiş gününe (gece yarısını aşan girişler için
  // ikisi birden) ait, bebeğe özel kayıtları çeken, daha dar ve güvenilir bir sorgu.
  const normalizeSleepRecords = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      if (raw.length > 0 && Array.isArray(raw[0]?.data)) return raw[0].data;
      if (raw.length > 0 && raw[0] && "babyId" in raw[0] && "data" in raw[0]) {
        return Array.isArray(raw[0].data) ? raw[0].data : [];
      }
      return raw;
    }
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.content)) return raw.content;
    if (Array.isArray(raw.records)) return normalizeSleepRecords(raw.records);
    return [];
  };

  const toDateStr = (d) =>
    `${d.year}-${String(d.month + 1).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;

  useEffect(() => {
    const loadRecords = async () => {
      if (!babyId || !startDate) {
        setSleepRecords([]);
        return;
      }
      try {
        const startDateStr = toDateStr(startDate);
        const endDateStr = endDate ? toDateStr(endDate) : startDateStr;
        const dateStrs = Array.from(new Set([startDateStr, endDateStr]));

        const results = await Promise.all(
          dateStrs.map((d) => getSleepTrackingByDate(babyId, d)),
        );

        const merged = [];
        const seenIds = new Set();
        results.forEach((result) => {
          if (!result?.success) return;
          normalizeSleepRecords(result.records).forEach((record) => {
            const key = record?.id ?? JSON.stringify(record);
            if (seenIds.has(key)) return;
            seenIds.add(key);
            merged.push(record);
          });
        });
        setSleepRecords(merged);
      } catch (err) {
        console.log("Kayıtlar çekilirken hata:", err);
        setSleepRecords([]);
      }
    };
    loadRecords();
  }, [babyId, startDate, endDate]);

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const formatDate = (date) => {
    if (!date) return "";
    return `${date.day} ${months[date.month]}, ${date.year}`;
  };

  const formatTime = (time) => {
    if (!time) return "";
    return `${time.hour.toString().padStart(2, "0")}:${time.minute.toString().padStart(2, "0")}`;
  };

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

  const isFormValid = startDate && startTime && endDate && endTime && babyId;

  const handleManualEntry = async () => {
    if (!isFormValid) {
      showAlert(
        "Eksik Bilgi",
        "Lütfen tüm tarih ve saat alanlarını doldurun.",
      );
      return;
    }

    if (!babyId) {
      showAlert("Hata", "Bebek bilgisi bulunamadı.");
      return;
    }

    const startDateTime = getFullDateTime(startDate, startTime);
    const endDateTime = getFullDateTime(endDate, endTime);

    // Bebeğin doğum tarihinden önce giriş engeli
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

    // FIX 3: İleri tarihli giriş engeli (13 Temmuz'da kaldırılan kontrolün geri getirilmesi)
    const futureStartError = validateNotFutureDatetime(startDateTime);
    if (futureStartError) {
      showAlert("Geçersiz Tarih", futureStartError);
      return;
    }

    const futureEndError = validateNotFutureDatetime(endDateTime);
    if (futureEndError) {
      showAlert("Geçersiz Tarih", futureEndError);
      return;
    }

    if (endDateTime <= startDateTime) {
      if (endDateTime.getTime() === startDateTime.getTime()) {
        showAlert(
          "Geçersiz Saat Aralığı",
          "Başlangıç ve bitiş zamanı aynı olamaz. Lütfen geçerli bir uyku aralığı belirleyin.",
        );
      } else {
        showAlert(
          "Geçersiz Zaman Aralığı",
          "Bitiş zamanı, başlangıç zamanından önce olamaz.",
        );
      }
      return;
    }

    const durationMs = endDateTime.getTime() - startDateTime.getTime();
    if (durationMs > 24 * 60 * 60 * 1000) {
      showAlert(
        "Geçersiz Süre",
        "Tek seferlik uyku süresi 24 saati aşamaz. Lütfen geçerli bir zaman aralığı seçin.",
      );
      return;
    }

    const hasOverlap = sleepRecords.some((record) => {
      if (!record.startedAt || !record.endedAt) return false;
      const startParsed = parseLocalDateTime(record.startedAt);
      const endParsed = parseLocalDateTime(record.endedAt);
      if (!startParsed || !endParsed) return false;
      const existStart = startParsed.getTime();
      const existEnd = endParsed.getTime();
      const newStart = startDateTime.getTime();
      const newEnd = endDateTime.getTime();
      return newStart < existEnd && newEnd > existStart;
    });

    if (hasOverlap) {
      showAlert(
        "Çakışma Tespit Edildi",
        "Girdiğiniz saat aralığında zaten bir uyku kaydı var. Lütfen farklı bir zaman aralığı seçin.",
      );
      return;
    }

    setIsSaving(true);
    // FIX 4: toLocalISOString → UTC yerine lokal saat gönder
    const startedAt = toLocalISOString(startDateTime);
    const endedAt = toLocalISOString(endDateTime);

    const result = await addManualSleepTracking(babyId, startedAt, endedAt);
    setIsSaving(false);

    if (result.success) {
      navigation.goBack();
    } else {
      const errorMsg = (result?.error || "").toLowerCase();
      let userFriendlyTitle = "Kayıt Başarısız";
      let userFriendlyMsg = result?.error || "Uyku girişi kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.";

      if (
        errorMsg.includes("çakış") ||
        errorMsg.includes("overlap") ||
        errorMsg.includes("conflict") ||
        errorMsg.includes("already exist")
      ) {
        userFriendlyTitle = "Çakışma Tespit Edildi";
        userFriendlyMsg =
          "Girdiğiniz saat aralığında zaten bir uyku kaydı var. Lütfen farklı bir zaman aralığı seçin.";
      }

      showAlert(userFriendlyTitle, userFriendlyMsg);
    }
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const getDaysInMonth = (month, year) =>
    new Date(year, month + 1, 0).getDate();
  const days = generateArray(1, getDaysInMonth(tempMonth, tempYear));
  const currentYear = new Date().getFullYear();
  const years = generateArray(currentYear - 2, currentYear + 5);
  const hours = generateArray(0, 23);
  const minutes = generateArray(0, 59);

  // FIX 2: DatePickerModal ve TimePickerModal artık dışarıda tanımlı
  // component'leri kullanıyor (DatePickerColumn, TimePickerColumn)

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
              testID="sleep_add_back_button"
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <ArrowLeft width={scale(24)} height={scale(24)} />
            </TouchableOpacity>
            <Text
              testID="sleep_add_title"
              accessibilityLabel="sleep_add_title"
              style={styles.headerTitle}
            >
              Uyku Takibi
            </Text>
            <TouchableOpacity
              testID="sleep_add_notification_button"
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

      <BabySelectorBar
        babies={babies}
        selectedBabyId={selectedBabyId}
        onSelectBaby={(id) => setSelectedBabyId(id)}
        testIDPrefix="sleep_add_baby"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.topSection}>
            <Text
              testID="sleep_add_page_title"
              style={styles.pageTitle}
            >
              Geçmiş Uyku Girişi
            </Text>
            <SleepingBabyEmpty width={scale(105)} height={scale(105)} />
          </View>
          <View style={styles.inputSection}>
            <Text
              testID="sleep_add_start_time_label"
              style={styles.inputLabel}
            >
              Uyku Başlangıç Zamanı
            </Text>
            <View style={styles.selectorRow}>
              <TouchableOpacity
                testID="sleep_add_start_date_button"
                accessibilityLabel="sleep_add_start_date_button"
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
                testID="sleep_add_start_time_button"
                accessibilityLabel="sleep_add_start_time_button"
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
            <Text
              testID="sleep_add_end_time_label"
              style={styles.inputLabel}
            >
              Uyku Bitiş Zamanı
            </Text>
            <View style={styles.selectorRow}>
              <TouchableOpacity
                testID="sleep_add_end_date_button"
                accessibilityLabel="sleep_add_end_date_button"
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
                testID="sleep_add_end_time_button"
                accessibilityLabel="sleep_add_end_time_button"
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
          testID="sleep_add_save_button"
          accessibilityLabel="sleep_add_save_button"
          title={isSaving ? "Kaydediliyor..." : "Uyku Girişi Yap"}
          onPress={handleManualEntry}
          variant={isFormValid && !isSaving ? "active" : "disabled"}
          style={styles.submitButton}
          textStyle={styles.submitButtonText}
          disabled={!isFormValid || isSaving}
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
            testID="sleep_add_date_picker_title"
            accessibilityLabel="sleep_add_date_picker_title"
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
            testID="sleep_add_date_picker_save_button"
            accessibilityLabel="sleep_add_date_picker_save_button"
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
            testID="sleep_add_time_picker_title"
            accessibilityLabel="sleep_add_time_picker_title"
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
            testID="sleep_add_time_picker_save_button"
            accessibilityLabel="sleep_add_time_picker_save_button"
            title="Kaydet"
            variant="active"
            onPress={handleConfirmTime}
            style={styles.saveButton}
            textStyle={styles.saveButtonText}
          />
        </View>
      </Modal>

      {/* Modern UI/UX Alert / Warning Modal */}
      <RNModal
        visible={alertModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAlertModalVisible(false)}
      >
        <View style={styles.alertModalOverlay}>
          <View style={styles.alertModalContent}>
            <View style={styles.warningIconContainer}>
              <Warning width={scale(44)} height={scale(44)} />
            </View>
            <Text
              testID="sleep_tracking_alert_title"
              accessibilityLabel="sleep_tracking_alert_title"
              style={styles.alertModalTitle}
            >
              {alertModalTitle}
            </Text>
            <Text
              testID="sleep_tracking_alert_message"
              accessibilityLabel="sleep_tracking_alert_message"
              style={styles.alertModalSubtitle}
            >
              {alertModalMessage}
            </Text>
            <View style={styles.alertModalButtonWrapper}>
              <TouchableOpacity
                testID="sleep_tracking_alert_confirm_button"
                accessibilityLabel="sleep_tracking_alert_confirm_button"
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
        </View>
      </RNModal>

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabySleepTrackingLoginSleepScreen;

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
  },
  topSection: { alignItems: "center", marginBottom: VerticalSpacing["2xl"] },
  pageTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xl"],
  },
  inputSection: { marginBottom: VerticalSpacing.xl },
  inputLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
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
  alertModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "88%",
    alignItems: "center",
  },
  warningIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  alertModalTitle: {
    ...TextStyles.bodyLargeMedium,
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
