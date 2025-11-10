import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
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
import { Typography } from "../constants/Typography";
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import { useAuth } from "../context/AuthContext";
import { moderateScale } from "react-native-size-matters";

const { width: screenWidth } = Dimensions.get("window");

// Developer Mode
const DEVELOPER_MODE = true;

const MyBabyGrowthTrackingScreen = () => {
  const navigation = useNavigation();
  const { addGrowthRecord, growthRecords, clearGrowthRecords } = useAuth();

  const [activeTab, setActiveTab] = useState("boy");
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [tempSelectedDate, setTempSelectedDate] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [longPressCount, setLongPressCount] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const valueInputRef = useRef(null);

  // Klavye dinleyicileri
  React.useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  const handleBackPress = () => navigation.goBack();

  // ✅ FIX: Tarih tekrarı düzeltildi ve farklı yıllar eklendi
  const mockDates = [
    { day: "22", month: "Ağustos", year: "2024" },
    { day: "23", month: "Eylül", year: "2025" },
    { day: "24", month: "Ekim", year: "2026" },
  ];

  const handleDateSelect = (dateObj) => {
    const dateString = `${dateObj.day} ${dateObj.month} ${dateObj.year}`;
    setTempSelectedDate(dateString);
  };

  const handleDateModalOpen = () => {
    setTempSelectedDate(selectedDate);
    setDateModalVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  const handleDateModalClose = () => {
    setDateModalVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const handleDateSave = () => {
    if (tempSelectedDate) {
      setSelectedDate(tempSelectedDate);
    }
    handleDateModalClose();
  };

  const handleSave = async () => {
    if (!valueInput || !selectedDate) {
      console.log("Missing input or date");
      return;
    }

    const numericValue = parseFloat(valueInput.replace(",", "."));
    if (isNaN(numericValue)) {
      console.log("Invalid numeric value");
      return;
    }

    console.log("Saving:", {
      activeTab,
      date: selectedDate,
      value: numericValue,
    });

    const result = await addGrowthRecord(activeTab, {
      date: selectedDate,
      value: numericValue,
    });

    console.log("Save result:", result);

    setValueInput("");
    setSelectedDate("");
    Keyboard.dismiss();
  };

  const getRecords = () => {
    try {
      const records = growthRecords?.[activeTab];

      if (!records || !Array.isArray(records)) {
        console.log("getRecords: No records or not an array");
        return [];
      }

      const validRecords = records.filter((r) => {
        const isValid = r && typeof r === "object" && r.value !== undefined;
        if (!isValid) {
          console.log("Invalid record found:", r);
        }
        return isValid;
      });

      console.log("Valid records:", JSON.stringify(validRecords, null, 2));

      return validRecords;
    } catch (error) {
      console.error("Error in getRecords:", error);
      return [];
    }
  };

  const getLastValue = () => {
    try {
      const records = growthRecords?.[activeTab];

      if (!records || !Array.isArray(records) || records.length === 0) {
        return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
      }

      const last = records[0];

      if (
        last &&
        typeof last === "object" &&
        "value" in last &&
        last.value !== undefined &&
        last.value !== null
      ) {
        const unit = activeTab === "kilo" ? "g" : "cm";
        return `${last.value} ${unit}`;
      }

      return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
    } catch (error) {
      console.error("Error in getLastValue:", error);
      return activeTab === "kilo" ? "0.00 g" : "0.00 cm";
    }
  };

  // Developer Mode
  const handleClearData = () => {
    Alert.alert(
      "Verileri Temizle",
      "Tüm büyüme takibi kayıtlarını silmek istediğinizden emin misiniz?",
      [
        {
          text: "İptal",
          style: "cancel",
        },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            const result = await clearGrowthRecords();
            if (result.success) {
              Alert.alert("Başarılı", "Tüm kayıtlar silindi");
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

  const renderRecordItem = ({ item, index }) => {
    try {
      console.log(`Rendering item ${index}:`, JSON.stringify(item, null, 2));

      if (!item || typeof item !== "object") {
        console.log("Invalid item:", item);
        return null;
      }

      const value =
        item.value !== undefined && item.value !== null
          ? String(item.value)
          : "0";
      const date = item.date ? String(item.date) : "";

      return (
        <View style={styles.recordItem}>
          {activeTab === "boy" && <BabyGrowthHeight width={40} height={40} />}
          {activeTab === "kilo" && <BabyGrowthWeight width={40} height={40} />}
          {activeTab === "bas" && <BabyGrowthHead width={40} height={40} />}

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
    } catch (error) {
      console.error("Error in renderRecordItem:", error, item);
      return null;
    }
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
            colors={["#6781F5", "#54A2FE"]}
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
          {mockDates.map((dateObj, index) => {
            const dateString = `${dateObj.day} ${dateObj.month} ${dateObj.year}`;
            const isSelected = tempSelectedDate === dateString;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pickerRow,
                  isSelected && styles.pickerRowSelected,
                ]}
                onPress={() => handleDateSelect(dateObj)}
              >
                <Text
                  style={[
                    styles.pickerDay,
                    isSelected && styles.pickerTextSelected,
                  ]}
                >
                  {dateObj.day}
                </Text>
                <Text
                  style={[
                    styles.pickerMonth,
                    isSelected && styles.pickerTextSelected,
                  ]}
                >
                  {dateObj.month}
                </Text>
                <Text
                  style={[
                    styles.pickerYear,
                    isSelected && styles.pickerTextSelected,
                  ]}
                >
                  {dateObj.year}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleDateSave}>
          <LinearGradient
            colors={["#6781F5", "#54A2FE"]}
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
        colors={["#FDE0FF", "#D6E4FF"]}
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
              <ArrowLeft width={24} height={24} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleTitlePress}
              activeOpacity={1}
              style={{ flex: 1 }}
            >
              <Text style={[Typography.styles.h5Semibold, styles.title]}>
                Büyüme Takibi
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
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
                  <BabyHeight width={93} height={93} />
                ) : (
                  <BabyHeightEmpty width={93} height={93} />
                ))}
              {activeTab === "kilo" &&
                (hasRecords ? (
                  <BabyWeight width={93} height={93} />
                ) : (
                  <BabyWeightEmpty width={93} height={93} />
                ))}
              {activeTab === "bas" &&
                (hasRecords ? (
                  <BabyHead width={93} height={93} />
                ) : (
                  <BabyHeadEmpty width={93} height={93} />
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
              {/* ✅ FIX: Klavye açıkken sadece birim (cm/g), kapalıyken açıklayıcı metin */}
              <TextInput
                ref={valueInputRef}
                style={[
                  styles.inputField,
                  styles.inputText,
                  {
                    fontFamily: Typography.styles.bodyMediumRegular.fontFamily,
                    fontSize: Typography.styles.bodyMediumRegular.fontSize,
                    lineHeight: Typography.styles.bodyMediumRegular.lineHeight,
                  },
                ]}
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
                placeholderTextColor="#868C91"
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
                  isFormValid ? ["#6781F5", "#54A2FE"] : ["#A3B2F5", "#A3C9F5"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.manualButtonGradient}
              >
                <View style={styles.manualButtonContent}>
                  <ButtonPlus width={24} height={24} />
                  <Text
                    style={[
                      styles.manualButtonText,
                      !isFormValid && styles.manualButtonTextDisabled,
                    ]}
                  >
                    Kaydet
                  </Text>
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
              {(() => {
                const records = getRecords();
                console.log("Rendering records list, count:", records.length);

                if (records.length === 0) {
                  return (
                    <View style={styles.emptyState}>
                      {activeTab === "boy" && (
                        <BabyHeightEmpty width={20} height={48} />
                      )}
                      {activeTab === "kilo" && (
                        <BabyWeightEmpty width={72} height={48} />
                      )}
                      {activeTab === "bas" && (
                        <BabyHeadEmpty width={62} height={48} />
                      )}
                      <Text style={styles.emptyStateText}>
                        Henüz bebeğinizin boyunu kaydetmediniz
                      </Text>
                    </View>
                  );
                }

                return (
                  <FlatList
                    data={records}
                    renderItem={renderRecordItem}
                    keyExtractor={(item, index) =>
                      item?.id || `record-${index}`
                    }
                    scrollEnabled={false}
                  />
                );
              })()}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {renderDateModal()}

      {/* Developer Mode Badge */}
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
  container: { flex: 1, backgroundColor: "#fff" },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: { width: 40 },
  title: { color: "#363F48", flex: 1, textAlign: "center" },
  notificationButton: { width: 40, alignItems: "flex-end" },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    borderRadius: 25,
    marginHorizontal: 20,
    padding: 4,
    borderWidth: 1,
    borderColor: "#F2F2F2",
    marginTop: 16,
  },
  tabWrapper: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
    marginHorizontal: 2,
  },
  activeGradient: {
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
  },
  inactiveTab: {
    backgroundColor: "transparent",
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
  },
  tabText: { fontWeight: "600", fontSize: 14 },
  activeTabText: { ...Typography.styles.bodyMediumMedium, color: "#fff" },
  inactiveTabText: { ...Typography.styles.bodyMediumMedium, color: "#464646" },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingBottom: 40 },
  content: { paddingHorizontal: 16, paddingTop: 30 },
  topSection: { alignItems: "center", marginBottom: 32 },
  totalLabel: {
    color: "#5E656D",
    marginBottom: 8,
    ...Typography.styles.bodyMediumRegular,
  },
  totalValue: {
    ...Typography.styles.h3Medium,
    color: "#363F48",
    marginBottom: 16,
  },
  addButton: {
    alignSelf: "center",
    marginTop: 32,
  },
  manualButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonContent: {
    width: moderateScale(180),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  manualButtonText: {
    ...Typography.styles.h5Medium,
    color: "#fff",
  },
  manualButtonTextDisabled: {
    color: "#fff",
  },
  recordsSection: { marginTop: 16 },
  recordsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  recordsTitle: {
    ...Typography.styles.h6SemiBold,
    color: "#363F48",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FF4444",
    borderRadius: 8,
  },
  clearButtonText: {
    ...Typography.styles.bodySmallMedium,
    color: "#fff",
  },
  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#ffff",
    borderRadius: 12,
    marginBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#868C91",
  },
  recordInfo: { flex: 1, marginLeft: 12 },
  recordType: {
    ...Typography.styles.bodyMediumMedium,
    color: "#363F48",
  },
  recordValue: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
  },
  recordDate: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "#ffff",
    borderRadius: 12,
  },
  emptyStateText: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginTop: 16,
    textAlign: "center",
    fontSize: 14,
  },
  modalOverlay: {
    justifyContent: "flex-end",
    margin: 0,
  },
  dateModalWrapper: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  datePickerTitle: {
    ...Typography.styles.h6Medium,
    marginBottom: 24,
    textAlign: "center",
    color: "#363F48",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  pickerContainer: {
    marginBottom: 24,
  },
  // ✅ FIX: Tarih seçimi için padding ayarlandı - hizalama sorunu giderildi
  pickerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 40,
  },
  pickerRowSelected: {
    backgroundColor: "#F0F0F0",
    borderRadius: 12,
    marginHorizontal: 0,
  },
  pickerDay: {
    ...Typography.styles.h6Medium,
    color: "#AFB2B6",
    textAlign: "center",
    minWidth: 30,
  },
  pickerMonth: {
    ...Typography.styles.h6Medium,
    color: "#AFB2B6",
    textAlign: "center",
    minWidth: 80,
  },
  pickerYear: {
    ...Typography.styles.h6Medium,
    color: "#AFB2B6",
    textAlign: "center",
    minWidth: 50,
  },
  pickerTextSelected: {
    ...Typography.styles.h5Medium,
    color: "#363F48",
  },
  saveButton: {
    width: moderateScale(343),
    height: moderateScale(48),
    marginTop: 8,
  },
  saveButtonGradient: {
    paddingVertical: 12,
    borderRadius: 100,
    alignItems: "center",
  },
  saveButtonText: {
    ...Typography.styles.h6Medium,
    color: "#fff",
  },
  inputWrapper: {
    marginTop: 8,
  },
  inputLabel: {
    marginBottom: 8,
    ...Typography.styles.h7Medium,
    color: "#363F48",
  },
  inputField: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  inputText: {
    color: "#868C91",
    fontSize: 16,
  },
  placeholderText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#868C91",
  },
  devModeBadge: {
    position: "absolute",
    top: 100,
    right: 0,
    backgroundColor: "#FF4444",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  devModeBadgeText: {
    ...Typography.styles.bodySmallMedium,
    color: "#fff",
    fontSize: 10,
  },
});
