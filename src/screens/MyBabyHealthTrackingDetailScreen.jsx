// screens/MyBabyHealthTrackingDetailScreen.js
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
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import Modal from "react-native-modal";
import Svg, { Path } from "react-native-svg";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ToothIcon from "../../assets/icons/ToothIconBackground.svg";
import ThermometerIcon from "../../assets/icons/ThermometerIconBackground.svg";
import SyringeIcon from "../../assets/icons/SyringeIconBackground.svg";
import PillIcon from "../../assets/icons/PillIconBackground.svg";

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

const MyBabyHealthTrackingDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const { type } = route.params;
  const { addHealthTrackingRecord } = useAuth();

  // Date state (for all types)
  const [selectedDate, setSelectedDate] = useState(null);

  // Time state (only for medicine)
  const [selectedTime, setSelectedTime] = useState(null);

  // Modal visibility
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);

  // Notes
  const [notes, setNotes] = useState("");
  const [isNotesFocused, setIsNotesFocused] = useState(false);
  const notesInputRef = useRef(null);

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

  const handleBackPress = () => navigation.goBack();

  // Check if this is medicine type (needs time picker)
  const isMedicineType = type === "medicine";

  // Get config based on type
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

  // Format functions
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

  // Open picker handlers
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
    StatusBar.setBarStyle("light-content");
  };

  const openTimePicker = () => {
    const current = selectedTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setTimePickerVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  // Confirm handlers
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

  // Form validation
  const isFormValid = () => {
    if (isMedicineType) {
      return selectedDate && selectedTime && notes.trim() !== "";
    }
    return selectedDate && notes.trim() !== "";
  };

  // Save handler
  const handleSave = async () => {
    if (!isFormValid()) return;

    let dateString = formatDate(selectedDate);
    if (isMedicineType && selectedTime) {
      dateString += `, ${formatTime(selectedTime)}`;
    }

    const recordData = {
      type: type,
      date: dateString,
      notes: notes.trim(),
      time: new Date().toISOString(),
    };

    const result = await addHealthTrackingRecord(recordData);

    if (result.success) {
      setSelectedDate(null);
      setSelectedTime(null);
      setNotes("");
      Keyboard.dismiss();
      navigation.goBack();
    }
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

  // Picker Column Component
  const PickerColumn = ({
    data,
    selectedValue,
    onValueChange,
    format,
    style,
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

    return (
      <View style={[styles.pickerColumn, style]}>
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
                style={[
                  styles.pickerItem,
                  isSelected && styles.pickerItemSelected,
                ]}
                onPress={() => {
                  onValueChange(item);
                  scrollViewRef.current?.scrollTo({
                    y: index * ITEM_HEIGHT,
                    animated: true,
                  });
                }}
              >
                <Text
                  style={[
                    styles.pickerText,
                    isSelected && styles.pickerTextSelected,
                  ]}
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
            <PickerColumn
              data={days}
              selectedValue={tempDay}
              onValueChange={setTempDay}
              format={(val) => val.toString().padStart(2, "0")}
              style={styles.dayColumn}
            />
            <PickerColumn
              data={generateArray(0, 11)}
              selectedValue={tempMonth}
              onValueChange={setTempMonth}
              format={(val) => months[val]}
              style={styles.monthColumn}
            />
            <PickerColumn
              data={years}
              selectedValue={tempYear}
              onValueChange={setTempYear}
              format={(val) => val.toString()}
              style={styles.yearColumn}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={onConfirm}>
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
            <PickerColumn
              data={hours}
              selectedValue={tempHour}
              onValueChange={setTempHour}
              format={(val) => val.toString().padStart(2, "0")}
              style={styles.timeColumn}
            />
            <Text style={styles.timeSeparator}>:</Text>
            <PickerColumn
              data={minutes}
              selectedValue={tempMinute}
              onValueChange={setTempMinute}
              format={(val) => val.toString().padStart(2, "0")}
              style={styles.timeColumn}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={onConfirm}>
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
            <Text style={styles.headerMainTitle}>Sağlık Takibi</Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={scale(32)} height={scale(32)} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.titleSection}>
        <Text style={styles.pageTitle}>{config.title}</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Icon Section */}
            <View style={styles.topSection}>{config.icon}</View>

            {/* Date/Time Section */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>{config.subtitle}</Text>

              {isMedicineType ? (
                // Medicine type: Date and Time separate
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
                    icon={
                      <ClockIcon size={scale(20)} color={palette.gray300} />
                    }
                    placeholder="Saat Seçin"
                    value={formatTime(selectedTime)}
                    onPress={openTimePicker}
                    style={styles.halfSelector}
                  />
                </View>
              ) : (
                // Other types: Only Date
                <SelectorButton
                  icon={
                    <CalendarIcon size={scale(20)} color={palette.gray300} />
                  }
                  placeholder="Tarih Seçin"
                  value={formatDate(selectedDate)}
                  onPress={openDatePicker}
                  style={styles.fullSelector}
                />
              )}
            </View>

            {/* Notes Section */}
            <TouchableOpacity
              style={styles.inputSection}
              onPress={() => notesInputRef.current?.focus()}
              activeOpacity={1}
            >
              <Text style={styles.inputLabel}>Notlarınız</Text>
              <TextInput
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
              />
              <Text style={styles.charCount}>{notes.length}/200</Text>
            </TouchableOpacity>

            {/* Save Button */}
            <TouchableOpacity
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
                <Text style={styles.mainButtonText}>Kaydet</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <DatePickerModal
        visible={isDatePickerVisible}
        onConfirm={handleConfirmDate}
        onCancel={handleCloseModal}
      />

      {/* Time Picker Modal (only for medicine) */}
      {isMedicineType && (
        <TimePickerModal
          visible={isTimePickerVisible}
          onConfirm={handleConfirmTime}
          onCancel={handleCloseModal}
        />
      )}
    </View>
  );
};

export default MyBabyHealthTrackingDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  gradientContainer: {
    width: "100%",
    paddingBottom: verticalScale(24),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
  },
  backButton: {
    width: scale(40),
  },
  headerMainTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: {
    width: scale(40),
    alignItems: "flex-end",
  },

  // Title Section
  titleSection: {
    paddingTop: verticalScale(32),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
    alignItems: "center",
  },
  pageTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },

  // Content
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: verticalScale(40),
  },
  content: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(30),
  },
  topSection: {
    alignItems: "center",
    marginBottom: verticalScale(32),
  },

  // Input Section
  inputSection: {
    marginTop: verticalScale(16),
  },
  inputLabel: {
    marginBottom: verticalScale(8),
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },

  // Selector Buttons
  selectorRow: {
    flexDirection: "row",
    gap: scale(12),
  },
  selectorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(16),
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    backgroundColor: palette.white,
  },
  halfSelector: {
    flex: 1,
  },
  fullSelector: {
    width: "100%",
  },
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: {
    color: palette.gray500,
  },

  // Text Area
  textAreaInput: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
    minHeight: verticalScale(120),
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  textAreaInputFocused: {
    borderColor: palette.blue500,
    borderWidth: 1,
  },
  charCount: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: verticalScale(4),
  },

  // Main Save Button
  addButton: {
    alignSelf: "center",
    marginTop: verticalScale(32),
    width: "100%",
  },
  mainButtonGradient: {
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(24),
    borderRadius: scale(100),
    alignItems: "center",
    justifyContent: "center",
  },
  mainButtonText: {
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
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
    paddingBottom:
      Platform.OS === "ios" ? verticalScale(34) : verticalScale(24),
  },
  modalHandle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(2),
    alignSelf: "center",
    marginBottom: verticalScale(20),
  },
  modalTitle: {
    ...TextStyles.h6Medium,
    marginBottom: verticalScale(24),
    textAlign: "center",
    color: palette.gray500,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
    paddingBottom: verticalScale(12),
  },

  // Picker Container
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: verticalScale(24),
  },
  pickerSelector: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: palette.gray50 || "#F3F4F6",
    borderRadius: scale(12),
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
  pickerItemSelected: {},
  pickerText: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  pickerTextSelected: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  timeSeparator: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
    marginHorizontal: scale(8),
  },

  // Modal Save Button
  saveButton: {
    marginTop: verticalScale(8),
  },
  saveButtonGradient: {
    paddingVertical: verticalScale(12),
    borderRadius: scale(100),
    alignItems: "center",
  },
  saveButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },
});
