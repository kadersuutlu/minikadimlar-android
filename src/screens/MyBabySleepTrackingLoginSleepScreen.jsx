// screens/MyBabySleepTrackingLoginSleepScreen.js
import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import Svg, { Path, Rect } from "react-native-svg";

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
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";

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

const MyBabySleepTrackingLoginSleepScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { addSleepRecord } = useAuth();

  const [isFormValid, setIsFormValid] = useState(false);

  // Start date/time states
  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);

  // End date/time states
  const [endDate, setEndDate] = useState(null);
  const [endTime, setEndTime] = useState(null);

  // Modal visibility states
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);

  // Temp values for date picker
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  // Temp values for time picker
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  // Months array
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

  useEffect(() => {
    const isValid =
      startDate &&
      startTime &&
      endDate &&
      endTime &&
      getFullDateTime(endDate, endTime) > getFullDateTime(startDate, startTime);
    setIsFormValid(isValid);
  }, [startDate, startTime, endDate, endTime]);

  const getFullDateTime = (date, time) => {
    if (!date || !time) return null;
    return new Date(date.year, date.month, date.day, time.hour, time.minute);
  };

  const handleSave = async () => {
    if (!isFormValid) return;

    const startDateTime = getFullDateTime(startDate, startTime);
    const endDateTime = getFullDateTime(endDate, endTime);

    const result = await addSleepRecord({
      startDate: startDateTime.toISOString(),
      endDate: endDateTime.toISOString(),
      type: "manual",
    });

    if (result.success) {
      navigation.goBack();
    }
  };

  const handleBackPress = () => navigation.goBack();

  const calculateSleepDuration = () => {
    if (!startDate || !startTime || !endDate || !endTime)
      return "0 Saat 0 Dakika";

    const start = getFullDateTime(startDate, startTime);
    const end = getFullDateTime(endDate, endTime);
    const diff = end - start;

    if (diff < 0) return "0 Saat 0 Dakika";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours} Saat ${minutes} Dakika`;
  };

  const formatDate = (date) => {
    if (!date) return "";
    return `${date.day.toString().padStart(2, "0")} ${months[date.month]} ${
      date.year
    }`;
  };

  const formatTime = (time) => {
    if (!time) return "";
    return `${time.hour.toString().padStart(2, "0")}:${time.minute
      .toString()
      .padStart(2, "0")}`;
  };

  // Open date picker handlers
  const openStartDatePicker = () => {
    const current = startDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setStartDatePickerVisible(true);
  };

  const openStartTimePicker = () => {
    const current = startTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setStartTimePickerVisible(true);
  };

  const openEndDatePicker = () => {
    const current = endDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setEndDatePickerVisible(true);
  };

  const openEndTimePicker = () => {
    const current = endTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setEndTimePickerVisible(true);
  };

  // Confirm handlers
  const handleConfirmStartDate = () => {
    setStartDate({ day: tempDay, month: tempMonth, year: tempYear });
    setStartDatePickerVisible(false);
  };

  const handleConfirmStartTime = () => {
    setStartTime({ hour: tempHour, minute: tempMinute });
    setStartTimePickerVisible(false);
  };

  const handleConfirmEndDate = () => {
    setEndDate({ day: tempDay, month: tempMonth, year: tempYear });
    setEndDatePickerVisible(false);
  };

  const handleConfirmEndTime = () => {
    setEndTime({ hour: tempHour, minute: tempMinute });
    setEndTimePickerVisible(false);
  };

  // Generate arrays
  const generateArray = (start, end) => {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const days = generateArray(1, getDaysInMonth(tempMonth, tempYear));
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2
  );
  const hours = generateArray(0, 23);
  const minutes = generateArray(0, 59);

  // Date Picker Column Component (farklı stiller için)
  const DatePickerColumn = ({
    data,
    selectedValue,
    onValueChange,
    format,
    type, // 'day', 'month', 'year'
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
      } else {
        // month ve year aynı stil
        return isSelected
          ? styles.dateMonthYearTextSelected
          : styles.dateMonthYearTextUnselected;
      }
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
          contentContainerStyle={{
            paddingVertical: ITEM_HEIGHT,
          }}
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

  // Time Picker Column Component (saat seçimi için - mevcut stil korunuyor)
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
          contentContainerStyle={{
            paddingVertical: ITEM_HEIGHT,
          }}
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
            {/* Day Column */}
            <DatePickerColumn
              data={days}
              selectedValue={tempDay}
              onValueChange={setTempDay}
              format={(val) => val.toString().padStart(2, "0")}
              type="day"
            />

            {/* Month Column */}
            <DatePickerColumn
              data={generateArray(0, 11)}
              selectedValue={tempMonth}
              onValueChange={setTempMonth}
              format={(val) => months[val]}
              type="month"
            />

            {/* Year Column */}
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
            {/* Hour Column */}
            <TimePickerColumn
              data={hours}
              selectedValue={tempHour}
              onValueChange={setTempHour}
              format={(val) => val.toString().padStart(2, "0")}
            />

            <Text style={styles.timeSeparator}>:</Text>

            {/* Minute Column */}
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

  // Date/Time Selector Button
  const SelectorButton = ({ icon, placeholder, value, onPress }) => (
    <TouchableOpacity
      style={styles.selectorButton}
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
            <Text style={styles.headerTitle}>Uyku Ekle</Text>
            <View style={styles.placeholder} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.allContent}>
          {/* Top Section - Sleep Icon and Duration */}
          <View style={styles.topSection}>
            <SleepingBaby width={scale(75)} height={scale(75)} />
            <View style={styles.sleepTitle}>
              <Text style={styles.totalSleepTime}>Toplam Uyku Süresi</Text>
              <Text style={styles.totalSleepTimeValue}>
                {calculateSleepDuration()}
              </Text>
            </View>
          </View>

          {/* Start Time Section */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionLabel}>Uyku Başlangıç Zamanı</Text>
            <View style={styles.selectorRow}>
              <SelectorButton
                icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Tarih Seçin"
                value={formatDate(startDate)}
                onPress={openStartDatePicker}
              />
              <SelectorButton
                icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Saat Seçin"
                value={formatTime(startTime)}
                onPress={openStartTimePicker}
              />
            </View>
          </View>

          {/* End Time Section */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionLabel}>Uyku Bitiş Zamanı</Text>
            <View style={styles.selectorRow}>
              <SelectorButton
                icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Tarih Seçin"
                value={formatDate(endDate)}
                onPress={openEndDatePicker}
              />
              <SelectorButton
                icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                placeholder="Saat Seçin"
                value={formatTime(endTime)}
                onPress={openEndTimePicker}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Save Button */}
      <SafeAreaView edges={["bottom"]} style={styles.bottomSafeArea}>
        <View style={styles.buttonWrapper}>
          <CustomButton
            title="Kaydet"
            variant={isFormValid ? "active" : "disabled"}
            onPress={handleSave}
            disabled={!isFormValid}
            style={styles.submitButton}
            textStyle={styles.submitButtonText}
          />
        </View>
      </SafeAreaView>

      {/* Date Pickers */}
      <DatePickerModal
        visible={isStartDatePickerVisible}
        onConfirm={handleConfirmStartDate}
        onCancel={() => setStartDatePickerVisible(false)}
      />
      <DatePickerModal
        visible={isEndDatePickerVisible}
        onConfirm={handleConfirmEndDate}
        onCancel={() => setEndDatePickerVisible(false)}
      />

      {/* Time Pickers */}
      <TimePickerModal
        visible={isStartTimePickerVisible}
        onConfirm={handleConfirmStartTime}
        onCancel={() => setStartTimePickerVisible(false)}
      />
      <TimePickerModal
        visible={isEndTimePickerVisible}
        onConfirm={handleConfirmEndTime}
        onCancel={() => setEndTimePickerVisible(false)}
      />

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
  bottomSafeArea: {
    backgroundColor: palette.white,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(100),
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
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
  placeholder: {
    width: scale(40),
  },

  // Content
  allContent: {
    paddingTop: VerticalSpacing["2xl"],
    paddingHorizontal: HorizontalSpacing.md,
  },

  // Top Section
  topSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: Gap.xl,
    marginBottom: VerticalSpacing["2xl"],
  },
  sleepTitle: {
    gap: VerticalGap.xs,
  },
  totalSleepTime: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  totalSleepTimeValue: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },

  // Input Section
  inputSection: {
    marginBottom: VerticalSpacing.xl,
  },
  sectionLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
  },
  selectorRow: {
    flexDirection: "row",
    gap: Gap.md,
  },

  // Selector Button
  selectorButton: {
    flex: 1,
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
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: {
    color: palette.gray500,
  },

  // Button
  buttonWrapper: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    backgroundColor: palette.white,
  },
  submitButton: {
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
    borderRadius: scale(2),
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
  // Gün - Seçilmemiş: h7Medium, gray200
  dateDayTextUnselected: {
    ...TextStyles.h7Medium,
    color: palette.gray200,
  },
  // Gün - Seçilmiş: h6Medium, gray500
  dateDayTextSelected: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  // Ay ve Yıl - Seçilmemiş: h6Medium, gray200
  dateMonthYearTextUnselected: {
    ...TextStyles.h6Medium,
    color: palette.gray200,
  },
  // Ay ve Yıl - Seçilmiş: h5Medium, gray500
  dateMonthYearTextSelected: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
  },

  // Time Picker Text Styles (mevcut stil korunuyor)
  timeTextUnselected: {
    ...TextStyles.h4Regular,
    color: palette.gray200,
  },
  timeTextSelected: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
  },

  timeSeparator: {
    ...TextStyles.h5Medium,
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
