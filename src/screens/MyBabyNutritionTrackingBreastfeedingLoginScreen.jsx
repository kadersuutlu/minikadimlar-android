// screens/MyBabyNutritionTrackingBreastfeedingLoginScreen.js
import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  StatusBar,
  ScrollView,
  Alert,
  useWindowDimensions,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import {
  Swipeable,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Svg, { Path, Circle } from "react-native-svg";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Components
import CustomButton from "../components/CustomButton";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import BreastfeedingIcon from "../../assets/icons/HistoryEmzirme.svg";
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";
import BottleIcon from "../../assets/icons/HistoryBiberon.svg";
import BottleIconEmpty from "../../assets/icons/BottleIconEmpty.svg";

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

// Delete Icon Component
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

// Warning Icon Component for Delete Modal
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

const MyBabyNutritionTrackingBreastfeedingLoginScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const {
    addNutritionRecord,
    getTodayNutritionRecords,
    calculateTotalFeeding,
    deleteNutritionRecord,
  } = useAuth();

  const [activeTab, setActiveTab] = useState("emzirme");
  const [isLeftActive, setIsLeftActive] = useState(false);
  const [isRightActive, setIsRightActive] = useState(false);

  const [leftElapsedTime, setLeftElapsedTime] = useState(0);
  const [rightElapsedTime, setRightElapsedTime] = useState(0);

  const leftStartRef = useRef(null);
  const rightStartRef = useRef(null);
  const leftIntervalRef = useRef(null);
  const rightIntervalRef = useRef(null);

  // Bottle entry states - separate date and time
  const [bottleAmount, setBottleAmount] = useState(null);
  const [bottleDate, setBottleDate] = useState(null);
  const [bottleTime, setBottleTime] = useState(null);

  // Modal visibility states
  const [isBottleAmountModalVisible, setBottleAmountModalVisible] =
    useState(false);
  const [isBottleDatePickerVisible, setBottleDatePickerVisible] =
    useState(false);
  const [isBottleTimePickerVisible, setBottleTimePickerVisible] =
    useState(false);

  // Delete confirmation modal
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  // Swipeable refs
  const swipeableRefs = useRef({});

  // Temp values for date picker
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  // Temp values for time picker
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  // Bottle amount picker
  const [tempHundreds, setTempHundreds] = useState(0);
  const [tempTens, setTempTens] = useState(0);
  const [tempOnes, setTempOnes] = useState(0);

  const todayRecords = getTodayNutritionRecords();
  const totalFeedingFromContext = calculateTotalFeeding();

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

  const formatTime = (ms) => {
    if (!ms || isNaN(ms) || ms <= 0) return "00:00:00";
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  };

  const formatDate = (date) => {
    if (!date) return "";
    return `${date.day} ${months[date.month]}, ${date.year}`;
  };

  const formatTimeDisplay = (time) => {
    if (!time) return "";
    return `${time.hour.toString().padStart(2, "0")}:${time.minute
      .toString()
      .padStart(2, "0")}`;
  };

  // Timer handlers
  const handleLeftPress = async () => {
    try {
      if (!isLeftActive && !isRightActive) {
        const start = Date.now();
        leftStartRef.current = start;
        setLeftElapsedTime(0);
        setIsLeftActive(true);

        leftIntervalRef.current = setInterval(() => {
          setLeftElapsedTime(Date.now() - leftStartRef.current);
        }, 1000);

        setLeftElapsedTime(Date.now() - start);
      } else if (isLeftActive) {
        clearInterval(leftIntervalRef.current);
        const end = Date.now();

        const startIso = new Date(leftStartRef.current).toISOString();
        const endIso = new Date(end).toISOString();
        await addNutritionRecord({
          type: "breastfeeding",
          side: "left",
          startDate: startIso,
          endDate: endIso,
          method: "timer",
        });

        leftStartRef.current = null;
        leftIntervalRef.current = null;
        setIsLeftActive(false);
        setLeftElapsedTime(0);
      }
    } catch (err) {
      console.warn("Left timer error:", err);
      clearInterval(leftIntervalRef.current);
      leftStartRef.current = null;
      leftIntervalRef.current = null;
      setIsLeftActive(false);
      setLeftElapsedTime(0);
    }
  };

  const handleRightPress = async () => {
    try {
      if (!isRightActive && !isLeftActive) {
        const start = Date.now();
        rightStartRef.current = start;
        setRightElapsedTime(0);
        setIsRightActive(true);

        rightIntervalRef.current = setInterval(() => {
          setRightElapsedTime(Date.now() - rightStartRef.current);
        }, 1000);

        setRightElapsedTime(Date.now() - start);
      } else if (isRightActive) {
        clearInterval(rightIntervalRef.current);
        const end = Date.now();

        const startIso = new Date(rightStartRef.current).toISOString();
        const endIso = new Date(end).toISOString();
        await addNutritionRecord({
          type: "breastfeeding",
          side: "right",
          startDate: startIso,
          endDate: endIso,
          method: "timer",
        });

        rightStartRef.current = null;
        rightIntervalRef.current = null;
        setIsRightActive(false);
        setRightElapsedTime(0);
      }
    } catch (err) {
      console.warn("Right timer error:", err);
      clearInterval(rightIntervalRef.current);
      rightStartRef.current = null;
      rightIntervalRef.current = null;
      setIsRightActive(false);
      setRightElapsedTime(0);
    }
  };

  useEffect(() => {
    return () => {
      if (leftIntervalRef.current) clearInterval(leftIntervalRef.current);
      if (rightIntervalRef.current) clearInterval(rightIntervalRef.current);
    };
  }, []);

  // Bottle entry handler
  const handleBottleEntry = async () => {
    if (!bottleAmount || !bottleDate || !bottleTime) return;

    const dateTime = new Date(
      bottleDate.year,
      bottleDate.month,
      bottleDate.day,
      bottleTime.hour,
      bottleTime.minute
    );

    await addNutritionRecord({
      type: "bottle",
      amount: bottleAmount,
      time: dateTime.toISOString(),
      method: "bottle",
    });

    setBottleAmount(null);
    setBottleDate(null);
    setBottleTime(null);
  };

  const handleBackPress = () => navigation.goBack();

  // Open picker handlers
  const openBottleDatePicker = () => {
    const current = bottleDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(current.day);
    setTempMonth(current.month);
    setTempYear(current.year);
    setBottleDatePickerVisible(true);
  };

  const openBottleTimePicker = () => {
    const current = bottleTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(current.hour);
    setTempMinute(current.minute);
    setBottleTimePickerVisible(true);
  };

  // Confirm handlers
  const handleConfirmBottleDate = () => {
    setBottleDate({ day: tempDay, month: tempMonth, year: tempYear });
    setBottleDatePickerVisible(false);
  };

  const handleConfirmBottleTime = () => {
    setBottleTime({ hour: tempHour, minute: tempMinute });
    setBottleTimePickerVisible(false);
  };

  // Delete handlers
  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    // Close all swipeables
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (recordToDelete && deleteNutritionRecord) {
      await deleteNutritionRecord(recordToDelete.id);
    }
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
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

  // Amount picker data
  const createPickerData = (start, end) => {
    return generateArray(start, end);
  };

  const hundreds = createPickerData(0, 9);
  const tens = createPickerData(0, 9);
  const ones = createPickerData(0, 9);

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

  // Amount Picker Modal
  const AmountPicker = ({ visible, onConfirm, onCancel }) => (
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
        <Text style={styles.modalTitle}>Beslenme Miktarı</Text>

        <View style={styles.pickerContainer}>
          <View style={styles.pickerSelector} />
          <View style={styles.amountPickerRow}>
            <PickerColumn
              data={hundreds}
              selectedValue={tempHundreds}
              onValueChange={setTempHundreds}
              format={(val) => val.toString()}
              style={styles.amountPickerColumn}
            />
            <PickerColumn
              data={tens}
              selectedValue={tempTens}
              onValueChange={setTempTens}
              format={(val) => val.toString()}
              style={styles.amountPickerColumn}
            />
            <PickerColumn
              data={ones}
              selectedValue={tempOnes}
              onValueChange={setTempOnes}
              format={(val) => val.toString()}
              style={styles.amountPickerColumn}
            />
            <Text style={styles.mlText}>ml</Text>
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

  // Delete Confirmation Modal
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
            activeOpacity={0.8}
          >
            <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteModalButtonFilled}
            onPress={cancelDelete}
            activeOpacity={0.8}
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

  // Render swipe action (delete button)
  const renderRightActions = (record) => {
    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => handleDeletePress(record)}
        activeOpacity={0.8}
      >
        <DeleteIcon size={scale(24)} color={palette.white} />
        <Text style={styles.deleteActionText}>Sil</Text>
      </TouchableOpacity>
    );
  };

  // Render history with swipeable
  const renderHistory = () => {
    return todayRecords
      .slice()
      .reverse()
      .map((record, index) => (
        <Swipeable
          key={record.id || index}
          ref={(ref) => (swipeableRefs.current[record.id] = ref)}
          renderRightActions={() => renderRightActions(record)}
          rightThreshold={40}
          overshootRight={false}
        >
          <View style={styles.historyItem}>
            {record.type === "breastfeeding" ? (
              <BreastfeedingIcon width={scale(44)} height={scale(44)} />
            ) : (
              <BottleIcon width={scale(44)} height={scale(44)} />
            )}
            <View style={styles.historyItemContent}>
              <Text style={styles.historyItemTitle}>
                {record.type === "breastfeeding"
                  ? record.side === "left"
                    ? "Sol"
                    : "Sağ"
                  : "Biberon"}
              </Text>
              <Text style={styles.historyItemTime}>
                {record.type === "breastfeeding"
                  ? `${new Date(record.startDate)
                      .getHours()
                      .toString()
                      .padStart(2, "0")}:${new Date(record.startDate)
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")} - ${new Date(record.endDate)
                      .getHours()
                      .toString()
                      .padStart(2, "0")}:${new Date(record.endDate)
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}`
                  : new Date(record.time)
                      .getHours()
                      .toString()
                      .padStart(2, "0") +
                    ":" +
                    new Date(record.time)
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}
              </Text>
            </View>
            <Text style={styles.historyItemDuration}>
              {record.type === "breastfeeding"
                ? `${Math.floor(
                    (new Date(record.endDate) - new Date(record.startDate)) /
                      (1000 * 60)
                  )} Dakika`
                : `${record.amount} ml`}
            </Text>
          </View>
        </Swipeable>
      ));
  };

  // Total calculations
  const getTotalMsFromContext = () => {
    const hours = totalFeedingFromContext?.hours || 0;
    const minutes = totalFeedingFromContext?.minutes || 0;
    return (hours * 3600 + minutes * 60) * 1000;
  };

  const totalMsLive =
    getTotalMsFromContext() +
    (isLeftActive ? leftElapsedTime : 0) +
    (isRightActive ? rightElapsedTime : 0);

  const totalHours = Math.floor(totalMsLive / (1000 * 3600));
  const totalMinutes = Math.floor((totalMsLive % (1000 * 3600)) / (1000 * 60));

  const isBottleFormValid = bottleAmount && bottleDate && bottleTime;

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
              <Text style={styles.headerTitle}>Beslenme Takibi</Text>
              <TouchableOpacity style={styles.notificationButton}>
                <Notification width={scale(32)} height={scale(32)} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* Tab Container */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab("emzirme")}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "emzirme" && styles.activeTabText,
              ]}
            >
              Emzirme
            </Text>
            <View style={styles.tabIndicatorContainer}>
              <View style={styles.inactiveTabIndicator} />
              {activeTab === "emzirme" && (
                <View style={styles.activeTabIndicator} />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab("biberon")}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "biberon" && styles.activeTabText,
              ]}
            >
              Biberon
            </Text>
            <View style={styles.tabIndicatorContainer}>
              <View style={styles.inactiveTabIndicator} />
              {activeTab === "biberon" && (
                <View style={styles.activeTabIndicator} />
              )}
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, minHeight: height }}
        >
          <View style={styles.content}>
            {activeTab === "emzirme" ? (
              <>
                {/* Emzirme Content */}
                <View style={styles.topSection}>
                  <Text style={styles.totalLabel}>Toplam Emzirme Süresi</Text>
                  <Text style={styles.totalValue}>
                    {String(totalHours).padStart(2, "0")}:
                    {String(totalMinutes).padStart(2, "0")}
                  </Text>
                </View>

                <View style={styles.timerSection}>
                  <View style={{ alignItems: "center" }}>
                    <TouchableOpacity
                      onPress={handleLeftPress}
                      activeOpacity={0.9}
                      style={[
                        styles.breastButton,
                        isLeftActive && styles.activeBreastButton,
                      ]}
                      disabled={isRightActive}
                    >
                      <Text
                        style={[
                          styles.breastLabel,
                          isLeftActive && styles.activeBreastLabel,
                        ]}
                      >
                        Sol
                      </Text>
                    </TouchableOpacity>
                    <Text
                      style={[
                        styles.timerValue,
                        { marginTop: verticalScale(8) },
                      ]}
                    >
                      {formatTime(leftElapsedTime)}
                    </Text>
                  </View>

                  <View style={{ alignItems: "center" }}>
                    <TouchableOpacity
                      onPress={handleRightPress}
                      activeOpacity={0.9}
                      style={[
                        styles.breastButton,
                        isRightActive && styles.activeBreastButton,
                      ]}
                      disabled={isLeftActive}
                    >
                      <Text
                        style={[
                          styles.breastLabel,
                          isRightActive && styles.activeBreastLabel,
                        ]}
                      >
                        Sağ
                      </Text>
                    </TouchableOpacity>
                    <Text
                      style={[
                        styles.timerValue,
                        { marginTop: verticalScale(8) },
                      ]}
                    >
                      {formatTime(rightElapsedTime)}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("MyBabyNutritionTrackingManualEntry")
                  }
                  disabled={isLeftActive || isRightActive}
                  style={{ alignSelf: "center", marginTop: 0 }}
                >
                  <LinearGradient
                    colors={
                      isLeftActive || isRightActive
                        ? palette.gradients.gradient1
                        : ["#A3B2F5", "#A3C9F5"]
                    }
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.manualButtonGradient}
                  >
                    <View style={styles.manualButtonContent}>
                      <ButtonPlus width={scale(24)} height={scale(24)} />
                      <Text style={styles.manualButtonText}>
                        Emzirme Girişi Yap
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              /* Biberon Content */
              <View style={styles.bottleContent}>
                <BottleIconEmpty width={scale(89)} height={scale(89)} />

                {/* Amount Input */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Beslenme Miktarı</Text>
                  <TouchableOpacity
                    style={styles.amountInput}
                    onPress={() => {
                      setTempHundreds(0);
                      setTempTens(0);
                      setTempOnes(0);
                      setBottleAmountModalVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.amountInputText,
                        bottleAmount && styles.amountInputTextFilled,
                      ]}
                    >
                      {bottleAmount ? `${bottleAmount} ml` : "Miktarı Girin"}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Date/Time Section */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Beslenme Zamanı</Text>
                  <View style={styles.selectorRow}>
                    <SelectorButton
                      icon={
                        <CalendarIcon
                          size={scale(20)}
                          color={palette.gray300}
                        />
                      }
                      placeholder="Tarih Seçin"
                      value={formatDate(bottleDate)}
                      onPress={openBottleDatePicker}
                      style={styles.halfSelector}
                    />
                    <SelectorButton
                      icon={
                        <ClockIcon size={scale(20)} color={palette.gray300} />
                      }
                      placeholder="Saat Seçin"
                      value={formatTimeDisplay(bottleTime)}
                      onPress={openBottleTimePicker}
                      style={styles.halfSelector}
                    />
                  </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                  disabled={!isBottleFormValid}
                  onPress={handleBottleEntry}
                  style={styles.saveBottleButtonWrapper}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={
                      !isBottleFormValid
                        ? ["#A3B2F5", "#A3C9F5"]
                        : palette.gradients.gradient1
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.saveBottleButtonGradient}
                  >
                    <View style={styles.manualButtonContent}>
                      <ButtonPlus width={scale(24)} height={scale(24)} />
                      <Text style={styles.manualButtonText}>Kaydet</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* History Section */}
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Beslenme Geçmişi</Text>
            {todayRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <BreastfeedingIconEmpty width={scale(60)} height={scale(60)} />
                <Text style={styles.emptyStateText}>
                  Bugün bebeğinizin beslenmesini{"\n"}kaydetmediniz
                </Text>
              </View>
            ) : (
              renderHistory()
            )}
          </View>
        </ScrollView>

        {/* Modals */}
        <DatePickerModal
          visible={isBottleDatePickerVisible}
          onConfirm={handleConfirmBottleDate}
          onCancel={() => setBottleDatePickerVisible(false)}
        />

        <TimePickerModal
          visible={isBottleTimePickerVisible}
          onConfirm={handleConfirmBottleTime}
          onCancel={() => setBottleTimePickerVisible(false)}
        />

        <AmountPicker
          visible={isBottleAmountModalVisible}
          onConfirm={() => {
            const amount = tempHundreds * 100 + tempTens * 10 + tempOnes;
            setBottleAmount(amount);
            setBottleAmountModalVisible(false);
          }}
          onCancel={() => setBottleAmountModalVisible(false)}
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

export default MyBabyNutritionTrackingBreastfeedingLoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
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

  // Tab Container
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
    marginTop: verticalScale(10),
    marginBottom: verticalScale(24),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(16),
    alignItems: "center",
    position: "relative",
  },
  tabText: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    textDecorationLine: "none",
  },
  activeTabText: {
    color: palette.gray500,
  },
  tabIndicatorContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  activeTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#6781F5",
  },
  inactiveTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#D7D9DA",
  },

  // Content
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: scale(16),
    paddingTop: 0,
  },

  // Emzirme Section
  topSection: {
    alignItems: "center",
    marginTop: verticalScale(16),
  },
  totalLabel: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  totalValue: {
    ...TextStyles.h1Medium,
    color: palette.gray500,
  },
  timerSection: {
    flexDirection: "row",
    justifyContent: "center",
    gap: scale(24),
    marginBottom: verticalScale(32),
  },
  breastButton: {
    width: scale(130),
    height: scale(130),
    borderRadius: scale(200),
    backgroundColor: "#F0F3FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: scale(5),
    borderColor: "#CCD6FF",
  },
  activeBreastButton: {
    backgroundColor: "#8D9FF2",
    borderColor: "#CCD6FF",
    ...Platform.select({
      ios: {
        shadowColor: "#768CEF",
        shadowOffset: { width: 8, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 32,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  breastLabel: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    marginBottom: verticalScale(8),
  },
  activeBreastLabel: {
    color: palette.white,
  },
  timerValue: {
    ...TextStyles.h4Regular,
    color: palette.gray500,
  },
  manualButtonGradient: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(32),
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(12),
  },
  manualButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // Bottle Section
  bottleContent: {
    alignItems: "center",
    gap: verticalScale(24),
    paddingTop: verticalScale(24),
  },
  inputSection: {
    width: "100%",
  },
  inputLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: verticalScale(8),
  },
  amountInput: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
  },
  amountInputText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
  },
  amountInputTextFilled: {
    color: palette.gray500,
  },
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
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: {
    color: palette.gray500,
  },
  saveBottleButtonWrapper: {
    alignSelf: "center",
    marginTop: verticalScale(8),
  },
  saveBottleButtonGradient: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(32),
    alignItems: "center",
    justifyContent: "center",
  },

  // History Section
  historySection: {
    marginHorizontal: scale(-16),
    marginTop: verticalScale(38),
    flex: 1,
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
    minHeight: verticalScale(300),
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
    marginLeft: scale(16),
    marginBottom: verticalScale(16),
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(12),
    padding: scale(16),
  },
  historyItemContent: {
    flex: 1,
    marginLeft: scale(16),
  },
  historyItemTitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: verticalScale(2),
  },
  historyItemTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
  },
  historyItemDuration: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
  },

  // Delete Action
  deleteAction: {
    backgroundColor: "#FF4444",
    justifyContent: "center",
    alignItems: "center",
    width: scale(80),
    borderRadius: scale(12),
    marginVertical: verticalScale(4),
  },
  deleteActionText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    marginTop: verticalScale(4),
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: verticalScale(16),
    textAlign: "center",
    lineHeight: moderateScale(24),
  },

  // Modal
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: scale(20),
  },
  modalContent: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
    paddingBottom:
      Platform.OS === "ios" ? verticalScale(34) : verticalScale(24),
  },
  modalHandle: {
    width: scale(62),
    height: verticalScale(5),
    backgroundColor: palette.gray500,
    borderRadius: scale(2.5),
    alignSelf: "center",
    marginBottom: verticalScale(16),
  },
  modalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
    marginBottom: verticalScale(24),
    paddingBottom: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },

  // Picker Container
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: verticalScale(32),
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
  amountPickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: scale(4),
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
  amountPickerColumn: {
    width: scale(50),
    height: "100%",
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
  mlText: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
    textAlign: "center",
    marginLeft: scale(8),
  },

  // Save Button
  saveButton: {
    marginTop: verticalScale(8),
  },
  saveButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // Delete Modal
  deleteModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(24),
    alignItems: "center",
    width: "100%",
  },
  deleteModalTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    marginTop: verticalScale(16),
    textAlign: "center",
  },
  deleteModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginTop: verticalScale(8),
    textAlign: "center",
  },
  deleteModalButtons: {
    flexDirection: "row",
    marginTop: verticalScale(24),
    gap: scale(12),
    width: "100%",
  },
  deleteModalButtonOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.gray200 || "#E5E7EB",
    borderRadius: scale(100),
    paddingVertical: verticalScale(14),
    alignItems: "center",
  },
  deleteModalButtonOutlineText: {
    ...TextStyles.h6Medium,
    color: palette.blue500 || "#6781F5",
  },
  deleteModalButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  deleteModalButtonGradient: {
    paddingVertical: verticalScale(14),
    alignItems: "center",
  },
  deleteModalButtonFilledText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },
});
