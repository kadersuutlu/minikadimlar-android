import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  StatusBar,
  Keyboard,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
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
  Gap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";

import {
  validateTrackingDate,
  getLocalDateString,
} from "../utils/dateValidation";

import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import BabyHeightEmpty from "../../assets/icons/BabyHeightEmpty.svg";
import BabyWeightEmpty from "../../assets/icons/BabyWeightEmpty.svg";
import BabyHeadEmpty from "../../assets/icons/BabyHeadEmpty.svg";
import BabyGrowthHeight from "../../assets/icons/SavedGrowthHeight.svg";
import BabyGrowthWeight from "../../assets/icons/SavedGrowthWeight.svg";
import BabyGrowthHead from "../../assets/icons/SavedGrowthHead.svg";
import DefaultHeight from "../../assets/icons/DefaultHeight.svg";
import DefaultWeight from "../../assets/icons/DefaultWeight.svg";
import DefaultHead from "../../assets/icons/DefaultHead.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";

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

const WarningIcon = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Circle cx="24" cy="24" r="24" fill="#6781F520" />
    <Circle cx="24" cy="24" r="18" fill="#6781F5" />
    <Path
      d="M24 16V26M24 32V32.01"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const DEVELOPER_MODE = false;
const ITEM_HEIGHT = verticalScale(50);
const VISIBLE_ITEMS = 3;

const MONTHS = [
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

const MONTH_INDEXES = Array.from({ length: 12 }, (_, index) => index);

const DatePickerColumn = ({
  data,
  selectedValue,
  onValueChange,
  format,
  colType,
}) => {
  const scrollRef = useRef(null);
  const currentOffsetRef = useRef(null);

  useEffect(() => {
    const index = data.findIndex((item) => item === selectedValue);
    if (index === -1 || !scrollRef.current) return;

    const targetOffset = index * ITEM_HEIGHT;

    if (
      currentOffsetRef.current !== null &&
      Math.abs(currentOffsetRef.current - targetOffset) < 1
    ) {
      return;
    }

    currentOffsetRef.current = targetOffset;

    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: targetOffset,
        animated: false,
      });
    });
  }, [data, selectedValue]);

  const handleScrollEnd = (event) => {
    const offset = event.nativeEvent.contentOffset.y;
    const index = Math.round(offset / ITEM_HEIGHT);

    currentOffsetRef.current = index * ITEM_HEIGHT;

    if (data[index] !== undefined && data[index] !== selectedValue) {
      onValueChange(data[index]);
    }
  };

  const getTextStyle = (isSelected) => {
    if (colType === "day") {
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
        onMomentumScrollEnd={handleScrollEnd}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      >
        {data.map((item, index) => (
          <TouchableOpacity
            key={item}
            style={styles.pickerItem}
            onPress={() => {
              const targetOffset = index * ITEM_HEIGHT;

              currentOffsetRef.current = targetOffset;
              onValueChange(item);

              scrollRef.current?.scrollTo({
                y: targetOffset,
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

const MyBabyGrowthTrackingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    addHeightMeasurement,
    addWeightMeasurement,
    addHeadCircumferenceMeasurement,
    getHeightMeasurements,
    getWeightMeasurements,
    getHeadCircumferenceMeasurements,
    deleteHeightMeasurement,
    deleteWeightMeasurement,
    deleteHeadCircumferenceMeasurement,
    getUnreadNotificationCount,
  } = useAuth();

  const selectedBabyId = route.params?.babyId || babies?.[0]?.id;

  const [activeTab, setActiveTab] = useState("boy");
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [longPressCount, setLongPressCount] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const swipeableRefs = useRef({});
  const valueInputRef = useRef(null);

  const [heightRecords, setHeightRecords] = useState([]);
  const [weightRecords, setWeightRecords] = useState([]);
  const [headRecords, setHeadRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  const months = MONTHS;

  const getRecords = () => {
    if (activeTab === "boy") return heightRecords;
    if (activeTab === "kilo") return weightRecords;
    return headRecords;
  };

  const getRecordDate = (record) => {
    const dateValue =
      activeTab === "boy"
        ? record.heightDate
        : activeTab === "kilo"
          ? record.weightDate
          : record.headCircumferenceDate;

    const timestamp = Date.parse(dateValue);
    return Number.isNaN(timestamp) ? 0 : timestamp;
  };

  const getLastValue = () => {
    const records = getRecords();

    if (records.length === 0) {
      return activeTab === "kilo" ? "0.0 kg" : "0.0 cm";
    }

    const last = records.reduce((latest, record) =>
      getRecordDate(record) > getRecordDate(latest) ? record : latest,
    );

    if (activeTab === "kilo") {
      return last.weightKg ? `${last.weightKg} kg` : "0.0 kg";
    }

    if (activeTab === "boy") {
      return last.height ? `${last.height} cm` : "0.0 cm";
    }

    return last.headCircumference ? `${last.headCircumference} cm` : "0.0 cm";
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "";

    const [datePart] = dateString.split("T");
    const [year, month, day] = datePart.split("-").map(Number);

    return `${day} ${months[month - 1]} ${year}`;
  };

  const fetchRecordsForActiveTab = async () => {
    if (!selectedBabyId) return;

    setLoading(true);

    let result;

    if (activeTab === "boy") {
      result = await getHeightMeasurements(selectedBabyId);

      if (result.success) {
        let records = [];

        if (Array.isArray(result.records) && result.records.length > 0) {
          records =
            result.records[0]?.data && Array.isArray(result.records[0].data)
              ? result.records[0].data
              : result.records;
        }

        setHeightRecords(records);
      }
    } else if (activeTab === "kilo") {
      result = await getWeightMeasurements(selectedBabyId);

      if (result.success) {
        let records = [];

        if (Array.isArray(result.records) && result.records.length > 0) {
          records =
            result.records[0]?.data && Array.isArray(result.records[0].data)
              ? result.records[0].data
              : result.records;
        }

        const recordsWithKg = records
          .filter((record) => record.weight != null)
          .map((record) => ({
            ...record,
            weightKg: (record.weight / 1000).toFixed(1),
          }));

        setWeightRecords(recordsWithKg);
      }
    } else {
      result = await getHeadCircumferenceMeasurements(selectedBabyId);

      if (result.success) {
        let records = [];

        if (Array.isArray(result.records) && result.records.length > 0) {
          records =
            result.records[0]?.data && Array.isArray(result.records[0].data)
              ? result.records[0].data
              : result.records;
        }

        setHeadRecords(records);
      }
    }

    setLoading(false);
  };

  const handleSave = async () => {
    if (!selectedBabyId) {
      Alert.alert("Hata", "Bebek bilgisi bulunamadı.");
      return;
    }

    if (!selectedDate) {
      Alert.alert("Eksik Bilgi", "Lütfen bir tarih seçin.");
      return;
    }

    if (!valueInput) {
      Alert.alert("Eksik Bilgi", "Lütfen bir değer girin.");
      return;
    }

    const numericValue = parseFloat(valueInput.replace(",", "."));

    if (isNaN(numericValue) || numericValue <= 0) {
      Alert.alert("Geçersiz Değer", "Lütfen geçerli bir sayı girin.");
      return;
    }

    const parts = selectedDate.split(" ");
    const day = parseInt(parts[0], 10);
    const monthIndex = months.indexOf(parts[1]);
    const year = parseInt(parts[2], 10);

    const localDate = new Date(year, monthIndex, day);
    const dateStr = getLocalDateString(localDate);

    const today = new Date();
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    if (localDate > todayDate) {
      Alert.alert("Geçersiz Tarih", "Gelecek tarihli kayıt eklenemez.");
      return;
    }

    const baby = babies.find((b) => b.id === selectedBabyId) ?? babies[0];
    const dateError = validateTrackingDate(dateStr, baby?.birthDate);

    if (dateError) {
      Alert.alert("Geçersiz Tarih", dateError);
      return;
    }

    setIsSaving(true);

    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateISO = `${year}-${mm}-${dd}T00:00:00.000Z`;

    let result;

    if (activeTab === "boy") {
      result = await addHeightMeasurement(selectedBabyId, numericValue, dateISO);
    } else if (activeTab === "kilo") {
      const weightInGrams = Math.round(numericValue * 1000);

      result = await addWeightMeasurement(
        selectedBabyId,
        weightInGrams,
        dateISO,
      );
    } else {
      result = await addHeadCircumferenceMeasurement(
        selectedBabyId,
        numericValue,
        dateISO,
      );
    }

    setIsSaving(false);

    if (result.success) {
      setValueInput("");
      setSelectedDate("");
      await fetchRecordsForActiveTab();
      Keyboard.dismiss();
    } else {
      Alert.alert(
        "Kayıt Başarısız",
        result?.error ||
          "Ölçüm kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  const handleDeletePress = (record) => {
    setRecordToDelete({ ...record, type: activeTab });
    setDeleteModalVisible(true);

    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;

    let result;

    if (recordToDelete.type === "boy") {
      result = await deleteHeightMeasurement(recordToDelete.id);
    } else if (recordToDelete.type === "kilo") {
      result = await deleteWeightMeasurement(recordToDelete.id);
    } else {
      result = await deleteHeadCircumferenceMeasurement(recordToDelete.id);
    }

    if (result.success) {
      delete swipeableRefs.current[recordToDelete.id];
      await fetchRecordsForActiveTab();
    }

    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  useEffect(() => {
    if (selectedBabyId) {
      fetchRecordsForActiveTab();
    }
  }, [selectedBabyId, activeTab]);

  useFocusEffect(
    React.useCallback(() => {
      if (selectedBabyId) {
        fetchRecordsForActiveTab();
      }
    }, [selectedBabyId, activeTab]),
  );

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true),
    );

    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false),
    );

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const handleBackPress = () => navigation.goBack();

  const handleNotificationPress = () => navigation.navigate("Notifications");

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);
    setValueInput("");
    setSelectedDate("");
    Keyboard.dismiss();
  };

  const handleDateModalOpen = () => {
    if (selectedDate) {
      const parts = selectedDate.split(" ");

      if (parts.length === 3) {
        setTempDay(parseInt(parts[0], 10));
        setTempMonth(months.indexOf(parts[1]));
        setTempYear(parseInt(parts[2], 10));
      }
    } else {
      setTempDay(new Date().getDate());
      setTempMonth(new Date().getMonth());
      setTempYear(new Date().getFullYear());
    }

    setDateModalVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  const handleDateModalClose = () => {
    setDateModalVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const handleDateSave = () => {
    setSelectedDate(`${tempDay} ${months[tempMonth]} ${tempYear}`);
    handleDateModalClose();
  };

  const handleTitlePress = () => {
    if (!DEVELOPER_MODE) return;

    const newCount = longPressCount + 1;
    setLongPressCount(newCount);

    if (newCount >= 5) {
      setLongPressCount(0);
    }
  };

  const days = useMemo(
    () =>
      Array.from(
        { length: new Date(tempYear, tempMonth + 1, 0).getDate() },
        (_, index) => index + 1,
      ),
    [tempMonth, tempYear],
  );

  const years = useMemo(
    () =>
      Array.from(
        { length: 5 },
        (_, index) => new Date().getFullYear() - 2 + index,
      ),
    [],
  );

  useEffect(() => {
    if (tempDay > days.length) {
      setTempDay(days.length);
    }
  }, [days.length, tempDay]);

  const renderRightActions = (record, index) => (
    <TouchableOpacity
      testID={`growth_tracking_delete_button_${index}`}
      accessibilityLabel={`growth_tracking_delete_button_${index}`}
      style={styles.deleteAction}
      onPress={() => handleDeletePress(record)}
      activeOpacity={0.8}
    >
      <DeleteIcon size={scale(24)} color={palette.white} />
      <Text style={styles.deleteActionText}>Sil</Text>
    </TouchableOpacity>
  );

  const renderRecordItem = ({ item, index }) => {
    if (!item || typeof item !== "object") return null;

    let value;
    let date;

    if (activeTab === "boy") {
      value = item.height || 0;
      date = formatDateDisplay(item.heightDate);
    } else if (activeTab === "kilo") {
      value = item.weightKg || "0.0";
      date = formatDateDisplay(item.weightDate);
    } else {
      value = item.headCircumference || 0;
      date = formatDateDisplay(item.headCircumferenceDate);
    }

    return (
      <Swipeable
        ref={(ref) => {
          swipeableRefs.current[item.id] = ref;
        }}
        renderRightActions={() => renderRightActions(item, index)}
        rightThreshold={40}
        overshootRight={false}
      >
        <View>
          <View style={styles.recordItem}>
            {activeTab === "boy" && (
              <BabyGrowthHeight width={scale(40)} height={scale(40)} />
            )}

            {activeTab === "kilo" && (
              <BabyGrowthWeight width={scale(40)} height={scale(40)} />
            )}

            {activeTab === "bas" && (
              <BabyGrowthHead width={scale(40)} height={scale(40)} />
            )}

            <View style={styles.recordInfo}>
              <Text style={styles.recordType}>
                {activeTab === "boy"
                  ? "Boy"
                  : activeTab === "kilo"
                    ? "Kilo"
                    : "Baş Çevresi"}
              </Text>

              <Text style={styles.recordValue}>
                {value} {activeTab === "kilo" ? "kg" : "cm"}
              </Text>
            </View>

            <Text style={styles.recordDate}>{date}</Text>
          </View>

          {index < getRecords().length - 1 && <View style={styles.recordDivider} />}
        </View>
      </Swipeable>
    );
  };

  const renderTabButton = (key, label, tabTestID) => {
    const isActive = activeTab === key;

    return (
      <TouchableOpacity
        key={key}
        testID={tabTestID}
        accessibilityLabel={tabTestID}
        style={styles.tabWrapper}
        onPress={() => handleTabChange(key)}
        activeOpacity={0.8}
      >
        {isActive ? (
          <LinearGradient
            colors={palette.gradients.gradient1 || ["#6781F5", "#54A2FE"]}
            style={styles.activeGradient}
          >
            <Text style={[styles.tabText, styles.activeTabText]}>{label}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.inactiveTab}>
            <Text style={[styles.tabText, styles.inactiveTabText]}>
              {label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderDateModal = () => (
    <Modal
      isVisible={dateModalVisible}
      onBackdropPress={handleDateModalClose}
      style={styles.modalOverlay}
      backdropOpacity={0.56}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver
      statusBarTranslucent
    >
      <View style={styles.dateModalWrapper}>
        <View style={styles.modalHandle} />

        <Text
          testID="growth_tracking_date_picker_title"
          accessibilityLabel="growth_tracking_date_picker_title"
          style={styles.datePickerTitle}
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
              data={MONTH_INDEXES}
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
          testID="growth_tracking_date_picker_save_button"
          accessibilityLabel="growth_tracking_date_picker_save_button"
          style={styles.saveButton}
          onPress={handleDateSave}
        >
          <LinearGradient
            colors={palette.gradients.gradient1 || ["#6781F5", "#54A2FE"]}
            style={styles.saveButtonGradient}
          >
            <Text style={styles.saveButtonText}>Kaydet</Text>
          </LinearGradient>
        </TouchableOpacity>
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

        <Text
          testID="growth_tracking_delete_confirm_title"
          accessibilityLabel="growth_tracking_delete_confirm_title"
          style={styles.deleteModalTitle}
        >
          Silmek istediğine emin misin?
        </Text>

        <Text style={styles.deleteModalSubtitle}>Bu işlem geri alınmaz!</Text>

        <View style={styles.deleteModalButtons}>
          <TouchableOpacity
            testID="growth_tracking_delete_confirm_button"
            accessibilityLabel="growth_tracking_delete_confirm_button"
            style={styles.deleteModalButtonOutline}
            onPress={confirmDelete}
          >
            <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="growth_tracking_delete_cancel_button"
            accessibilityLabel="growth_tracking_delete_cancel_button"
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

  const lastValueText = getLastValue();

  const activeUnit = activeTab === "kilo" ? "kg" : "cm";

  const valueInputLabel =
    activeTab === "boy"
      ? "Bebeğinizin Boyu"
      : activeTab === "kilo"
        ? "Bebeğinizin Kilosu"
        : "Bebeğinizin Baş Çevresi";

  const valueInputPlaceholder =
    activeTab === "boy"
      ? "Bebeğinizin Boyunu Yazın"
      : activeTab === "kilo"
        ? "Bebeğinizin Kilosunu Yazın"
        : "Bebeğinizin Baş Ölçüsünü Yazın";

  const isFormValid =
    selectedDate.trim() !== "" &&
    valueInput.trim() !== "" &&
    selectedBabyId &&
    !isSaving;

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
                activeOpacity={0.8}
              >
                <ArrowLeft width={scale(24)} height={scale(24)} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleTitlePress}
                activeOpacity={1}
                style={styles.titleWrapper}
              >
                <Text
                  testID="growth_tracking_title"
                  accessibilityLabel="growth_tracking_title"
                  style={styles.title}
                >
                  Büyüme Takibi
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.notificationButton}
                onPress={handleNotificationPress}
                activeOpacity={0.8}
              >
                <View style={styles.notificationIconWrapper}>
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

        <View style={styles.tabContainer}>
          {renderTabButton("boy", "Boy", "growth_tracking_tab_height")}
          {renderTabButton("kilo", "Kilo", "growth_tracking_tab_weight")}
          {renderTabButton("bas", "Baş Çevresi", "growth_tracking_tab_head")}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoidingView}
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
                <Text style={styles.totalLabel}>
                  {activeTab === "boy"
                    ? "Son Ölçülen Boy"
                    : activeTab === "kilo"
                      ? "Son Ölçülen Kilo"
                      : "Son Ölçülen Baş Çevresi"}
                </Text>

                <Text style={styles.totalValue}>{lastValueText}</Text>

                {activeTab === "boy" && (
                  <DefaultHeight width={scale(93)} height={scale(93)} />
                )}

                {activeTab === "kilo" && (
                  <DefaultWeight width={scale(93)} height={scale(93)} />
                )}

                {activeTab === "bas" && (
                  <DefaultHead width={scale(93)} height={scale(93)} />
                )}
              </View>

              <TouchableOpacity
                testID="growth_tracking_date_input"
                accessibilityLabel="growth_tracking_date_input"
                style={styles.inputWrapper}
                onPress={handleDateModalOpen}
                activeOpacity={0.8}
              >
                <Text style={styles.inputLabel}>
                  {activeTab === "boy"
                    ? "Boy Ölçüm Tarihi"
                    : activeTab === "kilo"
                      ? "Kilo Ölçüm Tarihi"
                      : "Baş Çevresi Ölçüm Tarihi"}
                </Text>

                <View style={styles.inputField}>
                  <Text
                    style={[
                      styles.inputText,
                      !selectedDate && styles.placeholderText,
                    ]}
                  >
                    {selectedDate || "Tarih Seçin"}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => valueInputRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.inputLabel}>{valueInputLabel}</Text>

                <View style={styles.valueInputField}>
                  <TextInput
                    testID="growth_tracking_value_input"
                    accessibilityLabel="growth_tracking_value_input"
                    ref={valueInputRef}
                    style={styles.valueTextInput}
                    value={valueInput}
                    onChangeText={setValueInput}
                    placeholder={
                      isKeyboardVisible ? activeUnit : valueInputPlaceholder
                    }
                    placeholderTextColor={palette.gray300}
                    keyboardType="decimal-pad"
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                  />

                  <Text style={styles.unitText}>{activeUnit}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                testID="growth_tracking_save_button"
                accessibilityLabel="growth_tracking_save_button"
                style={styles.addButton}
                onPress={handleSave}
                disabled={!isFormValid}
                activeOpacity={isFormValid ? 0.8 : 1}
              >
                <LinearGradient
                  colors={
                    isFormValid
                      ? palette.gradients.gradient1
                      : ["#A3B2F5", "#A3C9F5"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.manualButtonGradient}
                >
                  <View style={styles.manualButtonContent}>
                    <ButtonPlus width={scale(24)} height={scale(24)} />

                    <Text style={styles.manualButtonText}>
                      {isSaving ? "Kaydediliyor..." : "Kaydet"}
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.recordsSection}>
              <Text style={styles.recordsTitle}>Kaydedilen Büyüme</Text>

              {loading ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>Yükleniyor...</Text>
                </View>
              ) : getRecords().length === 0 ? (
                <View style={styles.emptyState}>
                  {activeTab === "boy" && (
                    <BabyHeightEmpty width={scale(20)} height={scale(48)} />
                  )}

                  {activeTab === "kilo" && (
                    <BabyWeightEmpty width={scale(72)} height={scale(48)} />
                  )}

                  {activeTab === "bas" && (
                    <BabyHeadEmpty width={scale(62)} height={scale(48)} />
                  )}

                  <Text
                    testID={`growth_tracking_empty_text_${activeTab}`}
                    accessibilityLabel={`growth_tracking_empty_text_${activeTab}`}
                    style={styles.emptyStateText}
                    numberOfLines={2}
                  >
                    {`Henüz bebeğinizin ${
                      activeTab === "boy"
                        ? "boyunu"
                        : activeTab === "kilo"
                          ? "kilosunu"
                          : "baş çevresini"
                    }\nkaydetmediniz`}
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={getRecords()}
                  renderItem={renderRecordItem}
                  keyExtractor={(item, index) =>
                    item?.id?.toString() || `record-${index}`
                  }
                  scrollEnabled={false}
                />
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {renderDateModal()}
        <DeleteConfirmationModal />

        {DEVELOPER_MODE && (
          <View style={styles.devModeBadge}>
            <Text style={styles.devModeBadgeText}>DEV MODE</Text>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
};

export default MyBabyGrowthTrackingScreen;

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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
  },

  backButton: {
    width: scale(40),
  },

  titleWrapper: {
    flex: 1,
  },

  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },

  notificationButton: {
    width: scale(40),
    alignItems: "flex-end",
  },

  notificationIconWrapper: {
    position: "relative",
  },

  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },

  tabContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(24),
    marginHorizontal: HorizontalSpacing.lg,
    marginTop: VerticalSpacing.md,
    height: verticalScale(34),
    padding: 0,
    borderWidth: 1,
    borderColor: palette.gray50 || "#F2F2F2",
    overflow: "hidden",
  },

  tabWrapper: {
    flex: 1,
    height: "100%",
    overflow: "hidden",
  },

  activeGradient: {
    width: "100%",
    height: "100%",
    borderRadius: scale(24),
    alignItems: "center",
    justifyContent: "center",
  },

  inactiveTab: {
    width: "100%",
    height: "100%",
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },

  tabText: {
    fontWeight: "600",
    fontSize: moderateScale(14),
  },

  activeTabText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },

  inactiveTabText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
  },

  keyboardAvoidingView: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  scrollViewContent: {
    paddingBottom: 0,
    backgroundColor: palette.white,
  },

  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.sm,
    backgroundColor: palette.white,
  },

  topSection: {
    alignItems: "center",
    marginBottom: VerticalSpacing.xl,
  },

  totalLabel: {
    color: palette.gray400,
    marginBottom: VerticalSpacing.xs,
    ...TextStyles.bodyMediumRegular,
  },

  totalValue: {
    ...TextStyles.h3Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.md,
  },

  inputWrapper: {
    marginTop: VerticalSpacing.xs,
  },

  inputLabel: {
    marginBottom: VerticalSpacing.xs,
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },

  inputField: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
  },

  inputText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },

  placeholderText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
  },

  valueInputField: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
  },

  valueTextInput: {
    flex: 1,
    paddingVertical: VerticalSpacing.md,
    paddingRight: HorizontalSpacing.sm,
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },

  unitText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray300,
  },

  addButton: {
    alignSelf: "center",
    marginTop: VerticalSpacing["2xl"],
  },

  manualButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xl,
    borderRadius: scale(100),
    alignItems: "center",
    justifyContent: "center",
  },

  manualButtonContent: {
    width: scale(180),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Gap.md,
  },

  manualButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
  },

  recordsSection: {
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

  recordsTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginLeft: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
  },

  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(12),
    padding: HorizontalSpacing.md,
  },

  recordDivider: {
    height: 1,
    backgroundColor: palette.gray100 || "#E8E8E8",
    marginHorizontal: HorizontalSpacing.md,
  },

  recordInfo: {
    flex: 1,
    marginLeft: HorizontalSpacing.sm,
  },

  recordType: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
  },

  recordValue: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },

  recordDate: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },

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
    paddingVertical: VerticalSpacing.xl,
    paddingHorizontal: HorizontalSpacing.md,
    gap: Gap.sm,
  },

  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
    fontSize: moderateScale(14),
  },

  modalOverlay: {
    justifyContent: "flex-end",
    margin: 0,
  },

  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
  },

  dateModalWrapper: {
    backgroundColor: palette.white,
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },

  modalHandle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(2),
    alignSelf: "center",
    marginBottom: VerticalSpacing.lg,
  },

  datePickerTitle: {
    ...TextStyles.h6Medium,
    marginBottom: VerticalSpacing.xl,
    textAlign: "center",
    color: palette.gray500,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
    paddingBottom: VerticalSpacing.sm,
  },

  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: VerticalSpacing.xl,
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

  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },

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

  saveButton: {
    marginTop: VerticalSpacing.xs,
  },

  saveButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    borderRadius: scale(100),
    alignItems: "center",
  },

  saveButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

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

  devModeBadge: {
    position: "absolute",
    top: verticalScale(100),
    right: 0,
    backgroundColor: "#FF4444",
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing["2xs"],
    borderTopLeftRadius: scale(8),
    borderBottomLeftRadius: scale(8),
  },

  devModeBadgeText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    fontSize: moderateScale(10),
  },
});