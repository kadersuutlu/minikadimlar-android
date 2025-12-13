// screens/MyBabyGrowthTrackingScreen.js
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
  FlatList,
  StatusBar,
  Keyboard,
  Alert,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import BabyHeight from "../../assets/icons/BabyHeight.svg";
import BabyWeight from "../../assets/icons/BabyWeight.svg";
import BabyHead from "../../assets/icons/BabyHead.svg";
import BabyHeightEmpty from "../../assets/icons/BabyHeightEmpty.svg";
import BabyWeightEmpty from "../../assets/icons/BabyWeightEmpty.svg";
import BabyHeadEmpty from "../../assets/icons/BabyHeadEmpty.svg";
import BabyGrowthHeight from "../../assets/icons/SavedGrowthHeight.svg";
import BabyGrowthWeight from "../../assets/icons/SavedGrowthWeight.svg";
import BabyGrowthHead from "../../assets/icons/SavedGrowthHead.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";

const DEVELOPER_MODE = true;
const ITEM_HEIGHT = verticalScale(50);
const VISIBLE_ITEMS = 3;

const MyBabyGrowthTrackingScreen = () => {
  const navigation = useNavigation();
  const { addGrowthRecord, growthRecords, clearGrowthRecords } = useAuth();

  const [activeTab, setActiveTab] = useState("boy");
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [longPressCount, setLongPressCount] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Picker temp values
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  const valueInputRef = useRef(null);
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
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const handleBackPress = () => navigation.goBack();

  const handleDateModalOpen = () => {
    if (selectedDate) {
      const parts = selectedDate.split(" ");
      if (parts.length === 3) {
        setTempDay(parseInt(parts[0]));
        setTempMonth(months.indexOf(parts[1]));
        setTempYear(parseInt(parts[2]));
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

  const handleSave = async () => {
    if (!valueInput || !selectedDate) return;
    const numericValue = parseFloat(valueInput.replace(",", "."));
    if (isNaN(numericValue)) return;
    await addGrowthRecord(activeTab, {
      date: selectedDate,
      value: numericValue,
    });
    setValueInput("");
    setSelectedDate("");
    Keyboard.dismiss();
  };

  const getRecords = () => {
    try {
      const records = growthRecords?.[activeTab];
      if (!records || !Array.isArray(records)) return [];
      return records.filter(
        (r) => r && typeof r === "object" && r.value !== undefined
      );
    } catch {
      return [];
    }
  };

  const getLastValue = () => {
    try {
      const records = growthRecords?.[activeTab];
      if (!records || !Array.isArray(records) || records.length === 0)
        return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
      const last = records[0];
      if (last && "value" in last && last.value !== undefined)
        return `${last.value} ${activeTab === "kilo" ? "g" : "cm"}`;
      return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
    } catch {
      return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Verileri Temizle",
      "Tüm büyüme takibi kayıtlarını silmek istediğinizden emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            const result = await clearGrowthRecords();
            if (result.success) Alert.alert("Başarılı", "Tüm kayıtlar silindi");
          },
        },
      ]
    );
  };

  const handleTitlePress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) {
      handleClearData();
      setLongPressCount(0);
    }
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const days = generateArray(1, new Date(tempYear, tempMonth + 1, 0).getDate());
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2
  );

  // Date Picker Column - Yeni stiller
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
          100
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

  const renderRecordItem = ({ item }) => {
    if (!item || typeof item !== "object") return null;
    const value = item.value !== undefined ? String(item.value) : "0";
    const date = item.date ? String(item.date) : "";
    return (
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
            {value} {activeTab === "kilo" ? "g" : "cm"}
          </Text>
        </View>
        <Text style={styles.recordDate}>{date}</Text>
      </View>
    );
  };

  const renderTabButton = (key, label) => {
    const isActive = activeTab === key;
    return (
      <TouchableOpacity
        key={key}
        style={styles.tabWrapper}
        onPress={() => setActiveTab(key)}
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
        <Text style={styles.datePickerTitle}>Tarih Seç</Text>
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
        <TouchableOpacity style={styles.saveButton} onPress={handleDateSave}>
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

  const lastValueText = getLastValue();
  const hasRecords = getRecords().length > 0;
  const isFormValid = selectedDate.trim() !== "" && valueInput.trim() !== "";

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
            <TouchableOpacity
              onPress={handleTitlePress}
              activeOpacity={1}
              style={{ flex: 1 }}
            >
              <Text style={styles.title}>Büyüme Takibi</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={scale(32)} height={scale(32)} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.tabContainer}>
        {renderTabButton("boy", "Boy")}
        {renderTabButton("kilo", "Kilo")}
        {renderTabButton("bas", "Baş Çevresi")}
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
            <View style={styles.topSection}>
              <Text style={styles.totalLabel}>
                {activeTab === "boy"
                  ? "Son Ölçülen Boy"
                  : activeTab === "kilo"
                  ? "Son Ölçülen Kilo"
                  : "Son Ölçülen Baş Çevresi"}
              </Text>
              <Text style={styles.totalValue}>{lastValueText}</Text>
              {activeTab === "boy" &&
                (hasRecords ? (
                  <BabyHeight width={scale(93)} height={scale(93)} />
                ) : (
                  <BabyHeightEmpty width={scale(93)} height={scale(93)} />
                ))}
              {activeTab === "kilo" &&
                (hasRecords ? (
                  <BabyWeight width={scale(93)} height={scale(93)} />
                ) : (
                  <BabyWeightEmpty width={scale(93)} height={scale(93)} />
                ))}
              {activeTab === "bas" &&
                (hasRecords ? (
                  <BabyHead width={scale(93)} height={scale(93)} />
                ) : (
                  <BabyHeadEmpty width={scale(93)} height={scale(93)} />
                ))}
            </View>

            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={handleDateModalOpen}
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
              <Text style={styles.inputLabel}>
                {activeTab === "boy"
                  ? "Bebeğinizin Boyu"
                  : activeTab === "kilo"
                  ? "Bebeğinizin Kilosu"
                  : "Bebeğinizin Baş Çevresi"}
              </Text>
              <TextInput
                ref={valueInputRef}
                style={[styles.inputField, styles.inputText]}
                value={valueInput}
                onChangeText={setValueInput}
                placeholder={
                  isKeyboardVisible
                    ? activeTab === "kilo"
                      ? "g"
                      : "cm"
                    : activeTab === "boy"
                    ? "Bebeğinizin Boyunu Yazın"
                    : activeTab === "kilo"
                    ? "Bebeğinizin Kilosunu Yazın"
                    : "Bebeğinizin Baş Ölçüsünü Yazın"
                }
                placeholderTextColor={palette.gray300}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={handleSave}
              />
            </TouchableOpacity>

            <TouchableOpacity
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
                  <Text style={styles.manualButtonText}>Kaydet</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.recordsSection}>
              <View style={styles.recordsHeader}>
                <Text style={styles.recordsTitle}>Kaydedilen Büyüme</Text>
                {DEVELOPER_MODE && getRecords().length > 0 && (
                  <TouchableOpacity
                    onPress={handleClearData}
                    style={styles.clearButton}
                  >
                    <Text style={styles.clearButtonText}>Temizle</Text>
                  </TouchableOpacity>
                )}
              </View>
              {getRecords().length === 0 ? (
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
                  <Text style={styles.emptyStateText}>
                    Henüz bebeğinizin boyunu kaydetmediniz
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={getRecords()}
                  renderItem={renderRecordItem}
                  keyExtractor={(item, index) => item?.id || `record-${index}`}
                  scrollEnabled={false}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {renderDateModal()}
      {DEVELOPER_MODE && (
        <View style={styles.devModeBadge}>
          <Text style={styles.devModeBadgeText}>DEV MODE</Text>
        </View>
      )}
    </View>
  );
};

export default MyBabyGrowthTrackingScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.white },
  gradientContainer: {
    width: "100%",
    paddingBottom: verticalScale(24),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
  },
  backButton: { width: scale(40) },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { width: scale(40), alignItems: "flex-end" },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: palette.white,
    borderRadius: scale(25),
    marginHorizontal: scale(20),
    padding: scale(4),
    borderWidth: 1,
    borderColor: palette.gray50 || "#F2F2F2",
    marginTop: verticalScale(16),
  },
  tabWrapper: {
    flex: 1,
    borderRadius: scale(20),
    overflow: "hidden",
    marginHorizontal: scale(2),
  },
  activeGradient: {
    paddingVertical: verticalScale(10),
    borderRadius: scale(20),
    alignItems: "center",
  },
  inactiveTab: {
    backgroundColor: "transparent",
    paddingVertical: verticalScale(10),
    borderRadius: scale(20),
    alignItems: "center",
  },
  tabText: { fontWeight: "600", fontSize: moderateScale(14) },
  activeTabText: { ...TextStyles.bodyMediumMedium, color: palette.white },
  inactiveTabText: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingBottom: verticalScale(40) },
  content: { paddingHorizontal: scale(16), paddingTop: verticalScale(30) },
  topSection: { alignItems: "center", marginBottom: verticalScale(32) },
  totalLabel: {
    color: palette.gray400,
    marginBottom: verticalScale(8),
    ...TextStyles.bodyMediumRegular,
  },
  totalValue: {
    ...TextStyles.h3Medium,
    color: palette.gray500,
    marginBottom: verticalScale(16),
  },
  inputWrapper: { marginTop: verticalScale(8) },
  inputLabel: {
    marginBottom: verticalScale(8),
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },
  inputField: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
  },
  inputText: { ...TextStyles.bodyMediumRegular, color: palette.gray300 },
  placeholderText: { ...TextStyles.bodyMediumRegular, color: palette.gray300 },
  addButton: { alignSelf: "center", marginTop: verticalScale(32) },
  manualButtonGradient: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(100),
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonContent: {
    width: scale(180),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(12),
  },
  manualButtonText: { ...TextStyles.h5Medium, color: palette.white },
  recordsSection: { marginTop: verticalScale(16) },
  recordsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(16),
  },
  recordsTitle: { ...TextStyles.h6SemiBold, color: palette.gray500 },
  clearButton: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: "#FF4444",
    borderRadius: scale(8),
  },
  clearButtonText: { ...TextStyles.bodySmallMedium, color: palette.white },
  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
    borderRadius: scale(12),
    marginBottom: verticalScale(8),
    borderBottomWidth: 0.5,
    borderBottomColor: palette.gray300,
  },
  recordInfo: { flex: 1, marginLeft: scale(12) },
  recordType: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  recordValue: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  recordDate: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  emptyState: {
    alignItems: "center",
    paddingVertical: verticalScale(16),
    backgroundColor: palette.white,
    borderRadius: scale(12),
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: verticalScale(16),
    textAlign: "center",
    fontSize: moderateScale(14),
  },
  modalOverlay: { justifyContent: "flex-end", margin: 0 },
  dateModalWrapper: {
    backgroundColor: palette.white,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(32),
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },
  modalHandle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(2),
    alignSelf: "center",
    marginBottom: verticalScale(20),
  },
  datePickerTitle: {
    ...TextStyles.h6Medium,
    marginBottom: verticalScale(24),
    textAlign: "center",
    color: palette.gray500,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
    paddingBottom: verticalScale(12),
  },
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
  pickerColumn: { flex: 1, height: "100%" },
  dayColumn: { flex: 0.8 },
  monthColumn: { flex: 1.2 },
  yearColumn: { flex: 1 },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  // Yeni Date Picker stilleri
  dateDayTextUnselected: { ...TextStyles.h7Medium, color: palette.gray200 },
  dateDayTextSelected: { ...TextStyles.h6Medium, color: palette.gray500 },
  dateMonthYearTextUnselected: {
    ...TextStyles.h6Medium,
    color: palette.gray200,
  },
  dateMonthYearTextSelected: { ...TextStyles.h5Medium, color: palette.gray500 },
  saveButton: { marginTop: verticalScale(8) },
  saveButtonGradient: {
    paddingVertical: verticalScale(12),
    borderRadius: scale(100),
    alignItems: "center",
  },
  saveButtonText: { ...TextStyles.h6Medium, color: palette.white },
  devModeBadge: {
    position: "absolute",
    top: verticalScale(100),
    right: 0,
    backgroundColor: "#FF4444",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderTopLeftRadius: scale(8),
    borderBottomLeftRadius: scale(8),
  },
  devModeBadgeText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    fontSize: moderateScale(10),
  },
});
