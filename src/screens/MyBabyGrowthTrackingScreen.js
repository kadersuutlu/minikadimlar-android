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
import { useNavigation, useRoute } from "@react-navigation/native";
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
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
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

const MyBabyGrowthTrackingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    addGrowthRecord,
    getGrowthRecordsByBaby,
    deleteGrowthRecord,
    clearGrowthRecords,
    babies,
  } = useAuth();

  // Seçili bebek ID'si - route'tan gelir veya ilk bebek kullanılır
  const selectedBabyId = route.params?.babyId || babies?.[0]?.id;
  const selectedBaby =
    babies?.find((b) => b.id === selectedBabyId) || babies?.[0];

  const [activeTab, setActiveTab] = useState("boy");
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [longPressCount, setLongPressCount] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const swipeableRefs = useRef({});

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
    if (!valueInput || !selectedDate || !selectedBabyId) {
      if (!selectedBabyId) {
        Alert.alert("Hata", "Lütfen önce bir bebek ekleyin");
      }
      return;
    }
    const numericValue = parseFloat(valueInput.replace(",", "."));
    if (isNaN(numericValue)) return;

    // Bebek ID'si ile birlikte kaydet
    await addGrowthRecord(selectedBabyId, activeTab, {
      date: selectedDate,
      value: numericValue,
    });
    setValueInput("");
    setSelectedDate("");
    setRefreshKey((prev) => prev + 1);
    Keyboard.dismiss();
  };

  // Delete handlers
  const handleDeletePress = (record) => {
    setRecordToDelete({ ...record, type: activeTab });
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (recordToDelete && deleteGrowthRecord) {
      await deleteGrowthRecord(
        selectedBabyId,
        recordToDelete.type,
        recordToDelete.id
      );
      setRefreshKey((prev) => prev + 1);
    }
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // Bebek bazlı kayıtları al
  const getRecords = () => {
    try {
      if (!selectedBabyId) return [];
      const babyRecords = getGrowthRecordsByBaby(selectedBabyId);
      const records = babyRecords?.[activeTab];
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
      if (!selectedBabyId) return activeTab === "kilo" ? "0.00 kg" : "0.00 cm";
      const babyRecords = getGrowthRecordsByBaby(selectedBabyId);
      const records = babyRecords?.[activeTab];
      if (!records || !Array.isArray(records) || records.length === 0)
        return activeTab === "kilo" ? "0.00 kg" : "0.00 cm";
      const last = records[0];
      if (last && "value" in last && last.value !== undefined) {
        if (activeTab === "kilo") {
          // Gram → kg dönüşümü
          const kgValue = (last.value / 1000).toFixed(1);
          return `${kgValue} kg`;
        }
        return `${last.value} cm`;
      }
      return activeTab === "kilo" ? "0.00 kg" : "0.00 cm";
    } catch {
      return activeTab === "kilo" ? "0.00 kg" : "0.00 cm";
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
            if (result.success) {
              Alert.alert("Başarılı", "Tüm kayıtlar silindi");
              setRefreshKey((prev) => prev + 1);
            }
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

  // Date Picker Column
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

  const renderRecordItem = ({ item }) => {
    if (!item || typeof item !== "object") return null;
    const value = item.value !== undefined ? String(item.value) : "0";
    const date = item.date ? String(item.date) : "";
    return (
      <Swipeable
        ref={(ref) => (swipeableRefs.current[item.id] = ref)}
        renderRightActions={() => renderRightActions(item)}
        rightThreshold={40}
        overshootRight={false}
      >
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
      </Swipeable>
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

  const lastValueText = getLastValue();
  const hasRecords = getRecords().length > 0;
  const isFormValid =
    selectedDate.trim() !== "" && valueInput.trim() !== "" && selectedBabyId;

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
              <TouchableOpacity
                onPress={handleTitlePress}
                activeOpacity={1}
                style={{ flex: 1 }}
              >
                <Text style={styles.title}>
                  {selectedBaby
                    ? `${selectedBaby.name} - Büyüme Takibi`
                    : "Büyüme Takibi"}
                </Text>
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
                    <Text style={styles.emptyStateText} numberOfLines={2}>
                      {"Henüz bebeğinizin boyunu\nkaydetmediniz"}
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={getRecords()}
                    renderItem={renderRecordItem}
                    keyExtractor={(item, index) =>
                      item?.id || `record-${index}`
                    }
                    scrollEnabled={false}
                    extraData={refreshKey}
                  />
                )}
              </View>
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
    paddingVertical: VerticalSpacing.md,
  },
  backButton: {
    width: scale(40),
  },
  title: {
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
    justifyContent: "space-around",
    backgroundColor: palette.white,
    borderRadius: scale(25),
    marginHorizontal: HorizontalSpacing.lg,
    padding: HorizontalSpacing["2xs"],
    borderWidth: 1,
    borderColor: palette.gray50 || "#F2F2F2",
    marginTop: VerticalSpacing.md,
  },
  tabWrapper: {
    flex: 1,
    borderRadius: scale(20),
    overflow: "hidden",
    marginHorizontal: HorizontalSpacing["2xs"],
  },
  activeGradient: {
    paddingVertical: VerticalSpacing.xs,
    borderRadius: scale(20),
    alignItems: "center",
  },
  inactiveTab: {
    backgroundColor: "transparent",
    paddingVertical: VerticalSpacing.xs,
    borderRadius: scale(20),
    alignItems: "center",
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

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Content
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.sm,
  },

  // Top Section
  topSection: {
    alignItems: "center",
    marginBottom: VerticalSpacing["xl"],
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

  // Input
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
    color: palette.gray300,
  },
  placeholderText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
  },

  // Add Button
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

  // Records Section
  recordsSection: {
    marginTop: VerticalSpacing.md,
  },
  recordsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: VerticalSpacing.md,
  },
  recordsTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },
  clearButton: {
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing["2xs"],
    backgroundColor: "#FF4444",
    borderRadius: scale(8),
  },
  clearButtonText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
  },

  // Record Item
  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
    borderRadius: scale(12),
    marginBottom: VerticalSpacing.xs,
    borderBottomWidth: 0.5,
    borderBottomColor: palette.gray300,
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
    paddingVertical: VerticalSpacing.md,
    backgroundColor: palette.white,
    borderRadius: scale(12),
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
    fontSize: moderateScale(14),
  },

  // Modal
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

  // Picker Container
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

  // Save Button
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

  // Dev Mode Badge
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
