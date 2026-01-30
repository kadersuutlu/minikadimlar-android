// screens/MyBabyDiaperTrackingEnterDiaperScreen.js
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

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import { scale, verticalScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Components
import CustomButton from "../components/CustomButton";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import DiaperIcon from "../../assets/icons/Diaper.svg";
import DiaperIconEmpty from "../../assets/icons/Diaper.svg";
import HistoryDiaper from "../../assets/icons/Diaper.svg";

// Calendar Icon Component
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

const MyBabyDiaperTrackingEnterDiaperScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // ✅ Backend fonksiyonları
  const {
    babies,
    addDiaperTracking,
    getDiaperTrackingByDate,
    deleteDiaperTracking,
  } = useAuth();

  // Get babyId from route params or use first baby
  const babyId = route.params?.babyId || babies?.[0]?.id;

  // ✅ Form states
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // ✅ Backend states
  const [diaperRecords, setDiaperRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ✅ Modal states
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  // ✅ Picker temp values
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

  // ✅ 1. ADD DIAPER RECORD
  const handleAddDiaper = async () => {
    if (!selectedDate || !selectedTime || !babyId) {
      Alert.alert("Uyarı", "Lütfen tarih ve saat seçin");
      return;
    }

    setIsSaving(true);

    const dateTime = new Date(
      selectedDate.year,
      selectedDate.month,
      selectedDate.day,
      selectedTime.hour,
      selectedTime.minute,
    );

    // ✅ Backend'e ISO string format
    const date = dateTime.toISOString();

    console.log("💾 Bez değişimi kaydı ekleniyor:", { babyId, date });

    const result = await addDiaperTracking(babyId, date);

    setIsSaving(false);

    if (result.success) {
      console.log("✅ Bez kaydı eklendi");
      Alert.alert("Başarılı", "Bez değişimi kaydedildi");
      setSelectedDate(null);
      setSelectedTime(null);
      await fetchDiaperRecords();
    } else {
      console.error("❌ Bez kayıt hatası:", result.error);
      Alert.alert("Hata", result.error || "Bez kaydı eklenemedi");
    }
  };

  // ✅ 2. FETCH DIAPER RECORDS
  const fetchDiaperRecords = async () => {
    if (!babyId) {
      console.log("⚠️ fetchDiaperRecords: babyId yok");
      return;
    }

    setLoading(true);
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0]; // "2025-01-28"
    console.log("📞 fetchDiaperRecords:", { babyId, dateStr });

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

      console.log("✅ Kayıtlar alındı:", records.length);
      setDiaperRecords(records);
    }

    setLoading(false);
  };

  // ✅ 3. DELETE DIAPER RECORD
  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;

    console.log("🗑️ Bez kaydı siliniyor:", recordToDelete.id);

    const result = await deleteDiaperTracking(recordToDelete.id);

    if (result.success) {
      console.log("✅ Bez kaydı silindi");
      await fetchDiaperRecords();
    } else {
      console.error("❌ Silme hatası:", result.error);
      Alert.alert("Hata", result.error || "Kayıt silinemedi");
    }

    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // ====================================
  // EFFECTS
  // ====================================

  // Component mount - İlk yükleme
  useEffect(() => {
    if (babyId) {
      fetchDiaperRecords();
    }
  }, [babyId]);

  // Focus effect - Ekrana dönüldüğünde yenile
  useFocusEffect(
    React.useCallback(() => {
      if (babyId) {
        fetchDiaperRecords();
      }
    }, [babyId]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const handleBackPress = () => navigation.goBack();
  // ✅ EKLE - Header kısmının HEMEN ÖNÜNE (handleBackPress'ten sonra)

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  const formatDate = (date) => {
    if (!date) return "";
    return `${date.day} ${months[date.month]}, ${date.year}`;
  };

  const formatTime = (time) => {
    if (!time) return "";
    return `${time.hour.toString().padStart(2, "0")}:${time.minute
      .toString()
      .padStart(2, "0")}`;
  };

  const openDatePicker = () => {
    const current = selectedDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setDatePickerVisible(true);
  };

  const openTimePicker = () => {
    const current = selectedTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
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
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          });
        }, 100);
      }
    }, [data, selectedValue]);

    const handleScroll = (event) => {
      const yOffset = event.nativeEvent.contentOffset.y;
      const index = Math.round(yOffset / ITEM_HEIGHT);
      if (data[index] !== undefined && data[index] !== selectedValue) {
        onValueChange(data[index]);
      }
    };

    const getTextStyle = (isSelected) => {
      if (type === "day") {
        return isSelected
          ? styles.dateDayTextSelected
          : styles.dateDayTextUnselected;
      }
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
          {data.map((item, index) => {
            const isSelected = item === selectedValue;
            return (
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
                <Text style={getTextStyle(isSelected)}>
                  {format ? format(item) : item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const TimePickerColumn = ({ data, selectedValue, onValueChange, format }) => {
    const scrollViewRef = useRef(null);

    useEffect(() => {
      const index = data.findIndex((item) => item === selectedValue);
      if (index !== -1 && scrollViewRef.current) {
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            y: index * ITEM_HEIGHT,
            animated: false,
          });
        }, 100);
      }
    }, [data, selectedValue]);

    const handleScroll = (event) => {
      const yOffset = event.nativeEvent.contentOffset.y;
      const index = Math.round(yOffset / ITEM_HEIGHT);
      if (data[index] !== undefined && data[index] !== selectedValue) {
        onValueChange(data[index]);
      }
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
          {data.map((item, index) => {
            const isSelected = item === selectedValue;
            return (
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
                    isSelected
                      ? styles.timeTextSelected
                      : styles.timeTextUnselected
                  }
                >
                  {format ? format(item) : item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const DatePickerModal = ({ visible, onConfirm, onCancel }) => (
    <Modal
      isVisible={visible}
      statusBarTranslucent
      onBackdropPress={onCancel}
      onBackButtonPress={onCancel}
      style={styles.modal}
      backdropOpacity={0.56}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver
      hideModalContentWhileAnimating
    >
      <View style={styles.modalContent}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Tarih Seç</Text>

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
          title="Kaydet"
          variant="active"
          onPress={onConfirm}
          style={styles.saveButton}
          textStyle={styles.saveButtonText}
        />
      </View>
    </Modal>
  );

  const TimePickerModal = ({ visible, onConfirm, onCancel }) => (
    <Modal
      isVisible={visible}
      statusBarTranslucent
      onBackdropPress={onCancel}
      onBackButtonPress={onCancel}
      style={styles.modal}
      backdropOpacity={0.56}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver
      hideModalContentWhileAnimating
    >
      <View style={styles.modalContent}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Saat Seç</Text>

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
          title="Kaydet"
          variant="active"
          onPress={onConfirm}
          style={styles.saveButton}
          textStyle={styles.saveButtonText}
        />
      </View>
    </Modal>
  );

  const DeleteConfirmationModal = () => (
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
        <Text style={styles.deleteModalTitle}>
          Silmek istediğine emin misin?
        </Text>
        <Text style={styles.deleteModalSubtitle}>Bu işlem geri alınmaz!</Text>
        <View style={styles.deleteModalButtons}>
          <TouchableOpacity
            style={styles.deleteModalButtonOutline}
            onPress={confirmDelete}
          >
            <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
          </TouchableOpacity>
          <TouchableOpacity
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
  );

  const SelectorButton = ({ icon, placeholder, value, onPress, style }) => (
    <TouchableOpacity
      style={[styles.selectorButton, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon}
      <Text style={[styles.selectorText, value && styles.selectorTextFilled]}>
        {value || placeholder}
      </Text>
    </TouchableOpacity>
  );

  const renderRightActions = (record) => (
    <TouchableOpacity
      style={styles.deleteAction}
      onPress={() => handleDeletePress(record)}
      activeOpacity={0.8}
    >
      <DeleteIcon size={scale(24)} color={palette.white} />
      <Text style={styles.deleteActionText}>Sil</Text>
    </TouchableOpacity>
  );

  const renderHistory = () => {
    if (loading) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Yükleniyor...</Text>
        </View>
      );
    }

    if (diaperRecords.length === 0) {
      return (
        <View style={styles.emptyState}>
          <DiaperIconEmpty width={scale(44)} height={scale(44)} />
          <Text style={styles.emptyStateText}>
            Bugün bebeğinizin bez{"\n"}değişimini kaydetmediniz
          </Text>
        </View>
      );
    }

    return diaperRecords
      .slice()
      .reverse()
      .map((record, index) => {
        // ✅ Backend'den gelen field: date (ISO string)
        const date = new Date(record.date);
        const timeStr = `${date.getHours().toString().padStart(2, "0")}:${date
          .getMinutes()
          .toString()
          .padStart(2, "0")}`;

        return (
          <Swipeable
            key={record.id || index}
            ref={(ref) => (swipeableRefs.current[record.id] = ref)}
            renderRightActions={() => renderRightActions(record)}
            rightThreshold={40}
            overshootRight={false}
          >
            <View style={styles.historyItem}>
              <HistoryDiaper width={scale(44)} height={scale(44)} />
              <View style={styles.historyItemContent}>
                <Text style={styles.historyItemTitle}>Bez Değişimi</Text>
                <Text style={styles.historyItemTime}>{timeStr}</Text>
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
              <Text style={styles.headerTitle}>Bez Takibi</Text>
              <TouchableOpacity
                style={styles.notificationButton}
                onPress={handleNotificationPress} // ← EKLE
              >
                <Notification width={scale(32)} height={scale(32)} />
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
            <DiaperIcon width={scale(105)} height={scale(105)} />

            {/* Date/Time Selection */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Bez Değişim Zamanı</Text>
              <View style={styles.selectorRow}>
                <SelectorButton
                  icon={
                    <CalendarIcon size={scale(20)} color={palette.gray300} />
                  }
                  placeholder="Tarih Seçin"
                  value={formatDate(selectedDate)}
                  onPress={openDatePicker}
                  style={styles.halfSelector}
                />
                <SelectorButton
                  icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                  placeholder="Saat Seçin"
                  value={formatTime(selectedTime)}
                  onPress={openTimePicker}
                  style={styles.halfSelector}
                />
              </View>
            </View>

            {/* Submit Button */}
            <CustomButton
              title={isSaving ? "Kaydediliyor..." : "Bez Değişimi Kaydet"}
              onPress={handleAddDiaper}
              variant={isFormValid && !isSaving ? "active" : "disabled"}
              style={styles.submitButton}
              textStyle={styles.submitButtonText}
              disabled={!isFormValid || isSaving}
            />
          </View>

          {/* History Section */}
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Bez Değişim Geçmişi</Text>
            {renderHistory()}
          </View>
        </ScrollView>

        {/* Modals */}
        <DatePickerModal
          visible={isDatePickerVisible}
          onConfirm={handleConfirmDate}
          onCancel={() => setDatePickerVisible(false)}
        />
        <TimePickerModal
          visible={isTimePickerVisible}
          onConfirm={handleConfirmTime}
          onCancel={() => setTimePickerVisible(false)}
        />
        <DeleteConfirmationModal />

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
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.xl,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: {
    width: scale(40),
    alignItems: "flex-start",
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: {
    width: scale(40),
    alignItems: "flex-end",
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Content
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
    alignItems: "center",
    gap: VerticalGap.xl,
  },
  pageTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },

  // Input Section
  inputSection: {
    width: "100%",
  },
  inputLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
  },

  // Selector
  selectorRow: {
    flexDirection: "row",
    gap: Gap.md,
  },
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
  halfSelector: {
    flex: 1,
  },
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: {
    color: palette.gray500,
  },

  // Submit Button
  submitButton: {
    width: "100%",
    marginTop: VerticalSpacing.md,
  },
  submitButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // History Section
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
      android: {
        elevation: 4,
      },
    }),
  },
  historyTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginLeft: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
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
  },
  historyItemTitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  historyItemTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
  },

  // Delete Action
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

  // Empty State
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

  // Modal
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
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

  // Picker Container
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

  // Picker Columns
  pickerColumn: {
    flex: 1,
    height: "100%",
  },
  dayColumn: {
    flex: 0.8,
  },
  monthColumn: {
    flex: 1.2,
  },
  yearColumn: {
    flex: 1,
  },
  timeColumn: {
    flex: 1,
    maxWidth: scale(80),
  },

  // Picker Item
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },

  // Date Picker Text Styles
  dateDayTextUnselected: {
    ...TextStyles.h7Medium,
    color: palette.gray200,
  },
  dateDayTextSelected: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  dateMonthYearTextUnselected: {
    ...TextStyles.h6Medium,
    color: palette.gray200,
  },
  dateMonthYearTextSelected: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
  },

  // Time Picker Text Styles
  timeTextUnselected: {
    ...TextStyles.h4Regular,
    color: palette.gray300,
  },
  timeTextSelected: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
  },
  timeSeparator: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
    marginHorizontal: HorizontalSpacing.xs,
  },

  // Save Button
  saveButton: {
    marginTop: VerticalSpacing.xs,
  },
  saveButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // Delete Modal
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
  deleteModalButtonOutlineText: {
    ...TextStyles.h7Medium,
    color: "#6781F5",
  },
  deleteModalButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  deleteModalButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
  },
  deleteModalButtonFilledText: {
    ...TextStyles.h7Medium,
    color: palette.white,
  },
});
