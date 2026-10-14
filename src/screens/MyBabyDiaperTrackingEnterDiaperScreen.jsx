// screens/MyBabyDiaperTrackingEnterDiaperScreen.js
// FIX 1: handleAddDiaper → optimistic update (setTimeout kaldırıldı, kayıt anında eklendi)
// FIX 2: renderHistory → "YYYY-MM-DDTHH:mm:ss" string'i lokal parse edildi (1 gün kayma düzeltildi)
// FIX 3: confirmDelete → optimistic delete (uyku/beslenme ekranlarıyla tutarlı)
// FIX 4: DatePickerColumn ve TimePickerColumn component dışına taşındı (picker yeniden yükleme sorunu çözüldü)
// FIX 5: İleri tarihli giriş engellendi
// FIX 6: toLocalISOString kullanıldı (UTC+3 saat farkı giderildi)

import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useFocusEffect,
  useRoute,
} from "@react-navigation/native";
import Modal from "react-native-modal";
import {
  Swipeable,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Svg, { Path, Circle } from "react-native-svg";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import { toLocalISOString } from "../utils/dateValidation";
import CustomButton from "../components/CustomButton";
import BabySelectorBar from "../components/BabySelectorBar";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import DiaperIcon from "../../assets/icons/Diaper.svg";
import DiaperIconEmpty from "../../assets/icons/Diaper.svg";
import HistoryDiaper from "../../assets/icons/Diaper.svg";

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

const DeleteIcon = ({ size = 24, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 5.98C17.67 5.65 14.32 5.48 10.98 5.48C9 5.48 7.02 5.58 5.04 5.78L3 5.98M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97M18.85 9.14L18.2 19.21C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14M10.33 16.5H13.66M9.5 12.5H14.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const WarningIcon = ({ size = 48, color = "#6781F5" }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Circle cx="24" cy="24" r="24" fill={`${color}20`} />
    <Circle cx="24" cy="24" r="18" fill={color} />
    <Path
      d="M24 16V26M24 32V32.01"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ITEM_HEIGHT = verticalScale(50);
const VISIBLE_ITEMS = 3;

// FIX 2: "YYYY-MM-DDTHH:mm:ss" veya "YYYY-MM-DD" string'ini UTC yorumlamadan lokal parse eder
const parseLocalDate = (dateString) => {
  if (!dateString) return new Date();

  if (dateString.endsWith("Z")) {
    return new Date(dateString);
  }

  const withoutTz = dateString.replace(/[+-]\d{2}:\d{2}$/, "");
  const [datePart, timePart] = withoutTz.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (timePart) {
    const timeParts = timePart.split(":").map(Number);
    return new Date(
      year,
      month - 1,
      day,
      timeParts[0] || 0,
      timeParts[1] || 0,
      timeParts[2] || 0,
    );
  }
  return new Date(year, month - 1, day, 0, 0);
};

// FIX 4: Component dışına taşındı — picker açıldığında yeniden yüklenme sorunu çözüldü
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

// FIX 4: Component dışına taşındı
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

const MyBabyDiaperTrackingEnterDiaperScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    addDiaperTracking,
    getDiaperTrackingByDate,
    deleteDiaperTracking,
    getUnreadNotificationCount,
  } = useAuth();
  const [selectedBabyId, setSelectedBabyId] = useState(
    route.params?.babyId || babies?.[0]?.id,
  );
  const babyId = selectedBabyId;
  const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];

  useEffect(() => {
    if (route.params?.babyId && route.params.babyId !== selectedBabyId) {
      setSelectedBabyId(route.params.babyId);
    }
  }, [route.params?.babyId]);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  // Bug 42 kök nedeni: Geçmiş Geçmişi listesi her zaman "bugün" tarihine göre
  // yeniden çekiliyordu (useEffect/useFocusEffect fetchDiaperRecords()'u HER ZAMAN
  // argümansız çağırıyordu → targetDate = new Date()). Geçmiş tarihli bir kayıt
  // eklenip anlık olarak gösterildikten sonra ekrana her yeniden odaklanmada
  // (sekme değişimi, modal kapanışı vb.) bu "bugün" sorgusu listeyi SESSİZCE
  // eziyordu; üstelik her satırda yalnızca SAAT gösterildiği (tarih hiç
  // yazılmıyordu) için kullanıcı "bugünün" listesine döndüğünü fark edemiyor,
  // gördüğü (farklı güne ait olabilecek) kayıt "bugünmüş gibi" görünüyordu.
  // historyDate artık hangi günün görüntülendiğini KALICI olarak tutar; bir
  // kayıt eklendiğinde o kaydın gününe geçer ve yeniden odaklanmalarda sıfırlanmaz.
  const [historyDate, setHistoryDate] = useState(() => new Date());
  const [diaperRecords, setDiaperRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  const swipeableRefs = useRef({});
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

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  const handleAddDiaper = async () => {
    if (!selectedDate || !selectedTime || !babyId) {
      Alert.alert("Eksik Bilgi", "Lütfen tarih ve saat seçin.");
      return;
    }

    const dateTime = new Date(
      selectedDate.year,
      selectedDate.month,
      selectedDate.day,
      selectedTime.hour,
      selectedTime.minute,
    );

    // FIX 5: İleri tarihli giriş engeli
    if (dateTime > new Date()) {
      Alert.alert("Geçersiz Tarih", "Gelecek tarihli giriş yapılamaz.");
      return;
    }

    setIsSaving(true);
    // FIX 6: toLocalISOString → UTC yerine lokal saat gönder
    const date = toLocalISOString(dateTime);

    const result = await addDiaperTracking(babyId, date);
    setIsSaving(false);

    if (result.success) {
      setSelectedDate(null);
      setSelectedTime(null);

      // FIX 1: optimistic update — backend'den dönen kaydı anında listeye ekle
      if (result.data) {
        setDiaperRecords((prev) => {
          const exists = prev.some((r) => r.id === result.data.id);
          if (exists) return prev;
          return [...prev, result.data];
        });
      }
      // Bug 42: görüntülenen günü kaydedilen tarihe geçir — bir sonraki odaklanmada
      // (sekme değişimi vb.) "bugüne" geri dönüp kaydı listeden kaybetmesin
      setHistoryDate(dateTime);
    } else {
      Alert.alert(
        "Kayıt Başarısız",
        result?.error ||
          "Bez değişimi kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  // Bug 42: "historyDate" state'inden okur — argüman almaz, böylece useEffect/
  // useFocusEffect ile aynı değere bağlı kalır ve odaklanma başına sessizce
  // "bugüne" dönmez (bkz. historyDate tanımındaki not).
  const fetchDiaperRecords = async () => {
    if (!babyId) return;
    setLoading(true);
    const dateStr = `${historyDate.getFullYear()}-${String(historyDate.getMonth() + 1).padStart(2, "0")}-${String(historyDate.getDate()).padStart(2, "0")}`;
    const result = await getDiaperTrackingByDate(babyId, dateStr);
    if (result.success) {
      let records = [];
      if (Array.isArray(result.records) && result.records.length > 0) {
        if (result.records[0]?.data && Array.isArray(result.records[0].data)) {
          records = result.records[0].data;
        } else {
          records = result.records;
        }
      }
      setDiaperRecords(records);
    }
    // hata durumunda mevcut listeye dokunma
    setLoading(false);
  };

  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  // FIX 3: optimistic delete — uyku/beslenme ekranlarıyla tutarlı
  const confirmDelete = async () => {
    if (!recordToDelete) return;
    const recordId = recordToDelete.id;

    setDeleteModalVisible(false);
    setRecordToDelete(null);
    setDiaperRecords((prev) => prev.filter((r) => r.id !== recordId));

    const result = await deleteDiaperTracking(recordId);
    if (result.success) {
      fetchDiaperRecords();
    } else {
      fetchDiaperRecords();
    }
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // ====================================
  // EFFECTS
  // ====================================

  useEffect(() => {
    if (babyId) fetchDiaperRecords();
  }, [babyId, historyDate]);

  useFocusEffect(
    React.useCallback(() => {
      if (babyId) fetchDiaperRecords();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [babyId, historyDate]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const formatDate = (date) =>
    date ? `${date.day} ${months[date.month]}, ${date.year}` : "";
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
  };
  const openTimePicker = () => {
    const c = selectedTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(c.hour);
    setTempMinute(c.minute);
    setTimePickerVisible(true);
  };
  const handleConfirmDate = () => {
    setSelectedDate({ day: tempDay, month: tempMonth, year: tempYear });
    setDatePickerVisible(false);
  };
  const handleConfirmTime = () => {
    setSelectedTime({ hour: tempHour, minute: tempMinute });
    setTimePickerVisible(false);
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
  const isFormValid = selectedDate && selectedTime && babyId;

  // ====================================
  // RENDER FUNCTIONS
  // ====================================

  const renderRightActions = (record, index) => (
    <TouchableOpacity
      testID={`diaper_tracking_delete_button_${index}`}
      accessibilityLabel={`diaper_tracking_delete_button_${index}`}
      style={styles.deleteAction}
      onPress={() => handleDeletePress(record)}
      activeOpacity={0.8}
    >
      <DeleteIcon size={scale(24)} color={palette.white} />
      <Text style={styles.deleteActionText}>Sil</Text>
    </TouchableOpacity>
  );

  // Bug 42: iki tarihin aynı takvim gününe ait olup olmadığını kontrol eder
  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const isHistoryToday = isSameDay(historyDate, new Date());
  const historyDayLabel = `${historyDate.getDate()} ${months[historyDate.getMonth()]}`;

  const renderHistory = () => {
    if (loading)
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Yükleniyor...</Text>
        </View>
      );
    if (diaperRecords.length === 0) {
      // Bug 42: hangi günün görüntülendiği her zaman açıkça belirtilir —
      // görüntülenen gün bugün değilse "Bugün" yerine gerçek tarih yazılır.
      const dayText = isHistoryToday ? "Bugün" : historyDayLabel;
      return (
        <View style={styles.emptyState}>
          <DiaperIconEmpty width={scale(44)} height={scale(44)} />
          <Text
            testID="diaper_tracking_empty_text"
            accessibilityLabel="diaper_tracking_empty_text"
            style={styles.emptyStateText}
          >
            {currentBaby?.name
              ? `${dayText} ${currentBaby.name} için bez\ndeğişimini kaydetmediniz`
              : `${dayText} bebeğinizin bez\ndeğişimini kaydetmediniz`}
          </Text>
        </View>
      );
    }
    return diaperRecords
      .slice()
      .reverse()
      .map((record, index) => {
        const date = parseLocalDate(record.date);
        const timeStr = date
          ? `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`
          : "--:--";
        // Bug 42: her kayıt kendi tarihini de gösterir — "bugünün kaydı gibi
        // görünme" sorununun kaynağı, satırlarda yalnızca saat olup tarih
        // hiç gösterilmemesiydi.
        const dateStr =
          date && !isSameDay(date, new Date())
            ? `${date.getDate()} ${months[date.getMonth()]}`
            : null;
        return (
          <Swipeable
            key={record.id || index}
            ref={(ref) => (swipeableRefs.current[record.id] = ref)}
            renderRightActions={() => renderRightActions(record, index)}
            rightThreshold={40}
            overshootRight={false}
          >
            <View style={styles.historyItem}>
              <HistoryDiaper width={scale(44)} height={scale(44)} />
              <View style={styles.historyItemContent}>
                <View style={styles.historyTitleRow}>
                  <Text style={styles.historyItemTitle}>Bez Değişimi</Text>
                  {currentBaby?.name && (
                    <View style={styles.recordBabyTag}>
                      <Text style={styles.recordBabyTagText}>{currentBaby.name}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.historyItemTime}>
                  {dateStr ? `${dateStr}, ${timeStr}` : timeStr}
                </Text>
              </View>
            </View>
          </Swipeable>
        );
      });
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
                testID="diaper_tracking_title"
                accessibilityLabel="diaper_tracking_title"
                style={styles.headerTitle}
              >
                Bez Takibi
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
        >
          <View style={styles.content}>
            <Text style={styles.pageTitle}>Bez Değişim Girişi</Text>
            <BabySelectorBar
              babies={babies}
              selectedBabyId={selectedBabyId}
              onSelectBaby={(id) => setSelectedBabyId(id)}
              testIDPrefix="diaper_tracking_baby"
            />
            <DiaperIcon width={scale(105)} height={scale(105)} />
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Bez Değişim Zamanı</Text>
              <View style={styles.selectorRow}>
                <TouchableOpacity
                  testID="diaper_tracking_date_button"
                  accessibilityLabel="diaper_tracking_date_button"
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
                  testID="diaper_tracking_time_button"
                  accessibilityLabel="diaper_tracking_time_button"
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
            </View>
            <CustomButton
              testID="diaper_tracking_save_button"
              accessibilityLabel="diaper_tracking_save_button"
              title={isSaving ? "Kaydediliyor..." : "Bez Değişimi Kaydet"}
              onPress={handleAddDiaper}
              variant={isFormValid && !isSaving ? "active" : "disabled"}
              style={styles.submitButton}
              textStyle={styles.submitButtonText}
              disabled={!isFormValid || isSaving}
            />
          </View>

          <View style={styles.historySection}>
            <View style={styles.historyHeaderRow}>
              <Text style={styles.historyTitle}>
                {isHistoryToday
                  ? "Bez Değişim Geçmişi"
                  : `Bez Değişim Geçmişi — ${historyDayLabel}`}
              </Text>
              {currentBaby?.name && (
                <View style={styles.babyBadge}>
                  <Text style={styles.babyBadgeText}>{currentBaby.name}</Text>
                </View>
              )}
            </View>
            {renderHistory()}
          </View>
        </ScrollView>

        <Modal
          isVisible={isDatePickerVisible}
          statusBarTranslucent
          onBackdropPress={() => setDatePickerVisible(false)}
          onBackButtonPress={() => setDatePickerVisible(false)}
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
              testID="diaper_tracking_date_picker_title"
              accessibilityLabel="diaper_tracking_date_picker_title"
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
              testID="diaper_tracking_date_picker_save_button"
              accessibilityLabel="diaper_tracking_date_picker_save_button"
              title="Kaydet"
              variant="active"
              onPress={handleConfirmDate}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>
        <Modal
          isVisible={isTimePickerVisible}
          statusBarTranslucent
          onBackdropPress={() => setTimePickerVisible(false)}
          onBackButtonPress={() => setTimePickerVisible(false)}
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
              testID="diaper_tracking_time_picker_title"
              accessibilityLabel="diaper_tracking_time_picker_title"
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
              testID="diaper_tracking_time_picker_save_button"
              accessibilityLabel="diaper_tracking_time_picker_save_button"
              title="Kaydet"
              variant="active"
              onPress={handleConfirmTime}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>
        <Modal
          isVisible={isDeleteModalVisible}
          statusBarTranslucent
          onBackdropPress={cancelDelete}
          onBackButtonPress={cancelDelete}
          style={styles.centerModal}
          backdropOpacity={0.56}
          animationIn="fadeIn"
          animationOut="fadeOut"
          useNativeDriver
        >
          <View style={styles.deleteModalContent}>
            <WarningIcon size={scale(48)} />
            <Text
              testID="diaper_tracking_delete_confirm_title"
              accessibilityLabel="diaper_tracking_delete_confirm_title"
              style={styles.deleteModalTitle}
            >
              Silmek istediğine emin misin?
            </Text>
            <Text style={styles.deleteModalSubtitle}>
              Bu işlem geri alınmaz!
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                testID="diaper_tracking_delete_confirm_button"
                accessibilityLabel="diaper_tracking_delete_confirm_button"
                style={styles.deleteModalButtonOutline}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="diaper_tracking_delete_cancel_button"
                accessibilityLabel="diaper_tracking_delete_cancel_button"
                style={styles.deleteModalButtonFilled}
                onPress={cancelDelete}
              >
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.deleteModalButtonGradient}
                >
                  <Text style={styles.deleteModalButtonFilledText}>Vazgeç</Text>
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
    </GestureHandlerRootView>
  );
};

export default MyBabyDiaperTrackingEnterDiaperScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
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
  notificationButton: { width: scale(40), alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
    alignItems: "center",
    gap: VerticalGap.xl,
  },
  pageTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  inputSection: { width: "100%" },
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
  submitButton: { width: "100%", marginTop: VerticalSpacing.md },
  submitButtonText: { ...TextStyles.h6Medium, color: palette.white },
  historySection: {
    flex: 1,
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xl,
    paddingBottom: VerticalSpacing.xl,
    marginTop: VerticalSpacing["2xl"],
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
    }),
  },
  historyHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
  },
  historyTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },
  babyBadge: {
    backgroundColor: "#F0F4FF",
    borderColor: "#D6E4FF",
    borderWidth: 1,
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(12),
  },
  babyBadgeText: {
    fontSize: scale(12),
    color: "#6781F5",
    fontWeight: "600",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(12),
    padding: HorizontalSpacing.md,
  },
  historyItemContent: {
    flex: 1,
    marginLeft: HorizontalSpacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  recordBabyTag: {
    backgroundColor: "#EFF3FF",
    borderColor: "#D6E4FF",
    borderWidth: 1,
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(6),
  },
  recordBabyTagText: {
    fontSize: scale(11),
    color: "#6781F5",
    fontWeight: "600",
  },
  historyItemTitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },
  historyItemTime: { ...TextStyles.bodySmallRegular, color: palette.gray400 },
  deleteAction: {
    backgroundColor: "#FF4444",
    justifyContent: "center",
    alignItems: "center",
    width: scale(80),
    borderRadius: scale(12),
    marginVertical: VerticalSpacing["2xs"],
  },
  deleteActionText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    marginTop: VerticalSpacing["2xs"],
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: ComponentSpacing.emptyState.paddingVertical,
    paddingHorizontal: ComponentSpacing.emptyState.paddingHorizontal,
    gap: ComponentSpacing.emptyState.gap,
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
  },
  modal: { justifyContent: "flex-end", margin: 0 },
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
  },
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
  deleteModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: HorizontalSpacing.xl,
    alignItems: "center",
    width: "100%",
  },
  deleteModalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
  },
  deleteModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginTop: VerticalSpacing.xs,
    textAlign: "center",
  },
  deleteModalButtons: {
    flexDirection: "row",
    marginTop: VerticalSpacing.xl,
    gap: Gap.md,
    width: "100%",
  },
  deleteModalButtonOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#6781F5",
    borderRadius: scale(100),
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
  },
  deleteModalButtonOutlineText: { ...TextStyles.h7Medium, color: "#6781F5" },
  deleteModalButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  deleteModalButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
  },
  deleteModalButtonFilledText: { ...TextStyles.h7Medium, color: palette.white },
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
