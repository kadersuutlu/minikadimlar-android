// screens/MyBabyNutritionTrackingManualEntryScreen.js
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

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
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
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";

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

// Clock Icon Component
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

const MyBabyNutritionTrackingManualEntryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // ✅ Backend fonksiyonu
  const { babies, addManualBreastfeeding } = useAuth();

  // Get babyId from route params or use first baby
  const babyId = route.params?.babyId || babies?.[0]?.id;

  // Start date/time states
  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);

  // End date/time states
  const [endDate, setEndDate] = useState(null);
  const [endTime, setEndTime] = useState(null);

  // ✅ Side selection state (left/right)
  const [selectedSide, setSelectedSide] = useState(null);

  // Modal visibility states
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);

  // Current picker type (to know which picker to update)
  const [currentPickerType, setCurrentPickerType] = useState(null);

  // Temp values for date picker
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  // Temp values for time picker
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  // Loading state
  const [isSaving, setIsSaving] = useState(false);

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
  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };
  // Format functions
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

  // Open picker handlers - Start
  const openStartDatePicker = () => {
    const current = startDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setCurrentPickerType("startDate");
    setStartDatePickerVisible(true);
  };

  const openStartTimePicker = () => {
    const current = startTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setCurrentPickerType("startTime");
    setStartTimePickerVisible(true);
  };

  // Open picker handlers - End
  const openEndDatePicker = () => {
    const current = endDate ||
      startDate || {
        day: new Date().getDate(),
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
      };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setCurrentPickerType("endDate");
    setEndDatePickerVisible(true);
  };

  const openEndTimePicker = () => {
    const current = endTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setCurrentPickerType("endTime");
    setEndTimePickerVisible(true);
  };

  // Confirm handlers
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

  // Get full DateTime
  const getFullDateTime = (date, time) => {
    if (!date || !time) return null;
    return new Date(date.year, date.month, date.day, time.hour, time.minute);
  };

  // Form validation
  const isFormValid =
    startDate && startTime && endDate && endTime && selectedSide && babyId;

  // ✅ Submit handler - Backend entegrasyonu
  const handleManualEntry = async () => {
    if (!isFormValid) {
      Alert.alert("Uyarı", "Lütfen tüm alanları doldurun");
      return;
    }

    if (!babyId) {
      Alert.alert("Hata", "Bebek seçilmedi");
      return;
    }

    const startDateTime = getFullDateTime(startDate, startTime);
    const endDateTime = getFullDateTime(endDate, endTime);

    if (endDateTime <= startDateTime) {
      Alert.alert("Uyarı", "Bitiş zamanı başlangıç zamanından sonra olmalıdır");
      return;
    }

    setIsSaving(true);

    // ✅ Backend'e ISO string format ve UPPERCASE side
    const startedAt = startDateTime.toISOString();
    const endedAt = endDateTime.toISOString();
    const side = selectedSide.toUpperCase(); // "left" → "LEFT", "right" → "RIGHT"

    console.log("💾 Manuel emzirme kaydı ekleniyor:", {
      babyId,
      startedAt,
      endedAt,
      side,
    });

    const result = await addManualBreastfeeding(
      babyId,
      startedAt,
      endedAt,
      side,
    );

    setIsSaving(false);

    if (result.success) {
      console.log("✅ Manuel emzirme kaydı eklendi");
      Alert.alert("Başarılı", "Emzirme kaydı eklendi", [
        {
          text: "Tamam",
          onPress: () => navigation.goBack(),
        },
      ]);
    } else {
      console.error("❌ Manuel emzirme kayıt hatası:", result.error);
      Alert.alert("Hata", result.error || "Emzirme kaydı eklenemedi");
    }
  };

  // Generate arrays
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

  // Date Picker Column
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

  // Time Picker Column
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

  // Date Picker Modal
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

  // Time Picker Modal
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

  // Selector Button Component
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
            <Text style={styles.headerTitle}>Beslenme Takibi</Text>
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
          <Text style={styles.pageTitle}>Geçmiş Emzirme Girişi</Text>
          <BreastfeedingIconEmpty width={scale(105)} height={scale(105)} />

          {/* Side Selection */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Emzirme Tarafı</Text>
            <View style={styles.sideSelectionRow}>
              <TouchableOpacity
                style={[
                  styles.sideButton,
                  selectedSide === "left" && styles.sideButtonActive,
                ]}
                onPress={() => setSelectedSide("left")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.sideButtonText,
                    selectedSide === "left" && styles.sideButtonTextActive,
                  ]}
                >
                  Sol
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sideButton,
                  selectedSide === "right" && styles.sideButtonActive,
                ]}
                onPress={() => setSelectedSide("right")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.sideButtonText,
                    selectedSide === "right" && styles.sideButtonTextActive,
                  ]}
                >
                  Sağ
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Start Time Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Emzirme Başlangıç Zamanı</Text>
            <View style={styles.selectorRow}>
              <SelectorButton
                icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Tarih Seçin"
                value={formatDate(startDate)}
                onPress={openStartDatePicker}
                style={styles.halfSelector}
              />
              <SelectorButton
                icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Saat Seçin"
                value={formatTime(startTime)}
                onPress={openStartTimePicker}
                style={styles.halfSelector}
              />
            </View>
          </View>

          {/* End Time Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Emzirme Bitiş Zamanı</Text>
            <View style={styles.selectorRow}>
              <SelectorButton
                icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Tarih Seçin"
                value={formatDate(endDate)}
                onPress={openEndDatePicker}
                style={styles.halfSelector}
              />
              <SelectorButton
                icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Saat Seçin"
                value={formatTime(endTime)}
                onPress={openEndTimePicker}
                style={styles.halfSelector}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomButtonContainer}>
        <CustomButton
          title={isSaving ? "Kaydediliyor..." : "Emzirme Girişi Yap"}
          onPress={handleManualEntry}
          variant={isFormValid && !isSaving ? "active" : "disabled"}
          style={styles.submitButton}
          textStyle={styles.submitButtonText}
          disabled={!isFormValid || isSaving}
        />
      </View>

      {/* Date Picker Modals */}
      <DatePickerModal
        visible={isStartDatePickerVisible || isEndDatePickerVisible}
        onConfirm={handleConfirmDate}
        onCancel={() => {
          setStartDatePickerVisible(false);
          setEndDatePickerVisible(false);
        }}
      />

      {/* Time Picker Modals */}
      <TimePickerModal
        visible={isStartTimePickerVisible || isEndTimePickerVisible}
        onConfirm={handleConfirmTime}
        onCancel={() => {
          setStartTimePickerVisible(false);
          setEndTimePickerVisible(false);
        }}
      />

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
  container: {
    flex: 1,
    backgroundColor: palette.white,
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
    alignItems: "flex-end",
  },

  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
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

  // Side Selection
  sideSelectionRow: {
    flexDirection: "row",
    gap: Gap.md,
  },
  sideButton: {
    flex: 1,
    paddingVertical: VerticalSpacing.sm,
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    alignItems: "center",
    backgroundColor: palette.white,
  },
  sideButtonActive: {
    backgroundColor: "#6781F5",
    borderColor: "#6781F5",
  },
  sideButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
  sideButtonTextActive: {
    color: palette.white,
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

  // Bottom Button
  bottomButtonContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    backgroundColor: palette.white,
  },
  submitButton: {
    marginBottom: VerticalSpacing.md,
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // Modal
  modal: {
    justifyContent: "flex-end",
    margin: 0,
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
});
