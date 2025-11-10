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
  Keyboard,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ToothIcon from "../../assets/icons/ToothIconBackground.svg";
import ThermometerIcon from "../../assets/icons/ThermometerIconBackground.svg";
import SyringeIcon from "../../assets/icons/SyringeIconBackground.svg";
import PillIcon from "../../assets/icons//PillIconBackground.svg";
import { Typography } from "../constants/Typography";
import { useNavigation, useRoute } from "@react-navigation/native";
import Modal from "react-native-modal";
import { useAuth } from "../context/AuthContext";
import { moderateScale } from "react-native-size-matters";

const { width: screenWidth } = Dimensions.get("window");

const MyBabyHealthTrackingDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { type } = route.params;
  const { addHealthTrackingRecord } = useAuth();

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [tempSelectedDate, setTempSelectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isNotesFocused, setIsNotesFocused] = useState(false);

  const notesInputRef = useRef(null);

  const handleBackPress = () => navigation.goBack();

  // ✅ FIX: Yıl tekrarı düzeltildi
  const mockDates = [
    { day: "22", month: "Ağustos", year: "2024" },
    { day: "23", month: "Eylül", year: "2025" },
    { day: "24", month: "Ekim", year: "2026" },
  ];

  // ✅ FIX: Başlıklar ve placeholder'lar düzeltildi
  const getConfig = () => {
    switch (type) {
      case "tooth":
        return {
          title: "Bebeğimin Dişi Çıktı",
          subtitle: "Diş Çıkarma Zamanı",
          placeholder:
            "Bebeğinizin diş çıkarması ile ilgili detayları buraya ekleyebilirsiniz.",
          icon: <ToothIcon width={93} height={93} />,
        };
      case "fever":
        return {
          title: "Bebeğimin Ateşi Çıktı",
          subtitle: "Ateş Çıkma Zamanı",
          placeholder: "Bebeğinizin ateş ölçülerini buraya ekleyebilirsiniz.",
          icon: <ThermometerIcon width={93} height={93} />,
        };
      case "vaccine":
        return {
          title: "Bebeğim Aşı Oldu",
          subtitle: "Aşı Zamanı",
          placeholder:
            "Bebeğinizin aşısıyla ilgili detayları buraya ekleyebilirsiniz.",
          icon: <SyringeIcon width={93} height={93} />,
        };
      case "medicine":
        return {
          title: "Bebeğim İlaca Başladı",
          subtitle: "İlaç Zamanı",
          placeholder:
            "Bebeğinizin ilacıyla ilgili detayları buraya ekleyebilirsiniz.",
          icon: <PillIcon width={93} height={93} />,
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
    if (!selectedDate || !notes.trim()) {
      return;
    }

    const recordData = {
      type: type,
      date: selectedDate,
      notes: notes.trim(),
      time: new Date().toISOString(),
    };

    const result = await addHealthTrackingRecord(recordData);

    if (result.success) {
      setSelectedDate("");
      setNotes("");
      Keyboard.dismiss();
      navigation.goBack();
    }
  };

  const isFormValid = selectedDate.trim() !== "" && notes.trim() !== "";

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
            <Text style={styles.headerMainTitle}>Sağlık Takibi</Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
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
            <View style={styles.topSection}>{config.icon}</View>

            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={handleDateModalOpen}
            >
              <Text style={styles.inputLabel}>{config.subtitle}</Text>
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
              onPress={() => notesInputRef.current?.focus()}
              activeOpacity={1}
            >
              <Text style={styles.inputLabel}>Notlarınız</Text>
              <TextInput
                ref={notesInputRef}
                style={[
                  styles.textAreaInput,
                  styles.inputText,
                  isNotesFocused && styles.textAreaInputFocused,
                  {
                    fontFamily: Typography.styles.bodyMediumRegular.fontFamily,
                    fontSize: Typography.styles.bodyMediumRegular.fontSize,
                    lineHeight: Typography.styles.bodyMediumRegular.lineHeight,
                  },
                ]}
                value={notes}
                onChangeText={setNotes}
                onFocus={() => setIsNotesFocused(true)}
                onBlur={() => setIsNotesFocused(false)}
                placeholder={config.placeholder}
                placeholderTextColor="#868C91"
                multiline
                maxLength={200}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{notes.length}/200</Text>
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
                  <Text style={styles.manualButtonText}>Kaydet</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Modal */}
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
    </View>
  );
};

export default MyBabyHealthTrackingDetailScreen;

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
    paddingVertical: 12,
  },
  backButton: { width: 40 },
  headerMainTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { width: 40, alignItems: "flex-end" },
  titleSection: {
    paddingTop: 32,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  pageTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
  },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingBottom: 40 },
  content: { paddingHorizontal: 16, paddingTop: 30 },
  topSection: { alignItems: "center", marginBottom: 32 },
  addButton: { alignSelf: "center", marginTop: 32 },
  manualButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonContent: {
    width: moderateScale(308),
    height: moderateScale(24),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonText: { ...Typography.styles.h6Medium, color: "#fff" },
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
    paddingBottom: 12,
  },
  pickerContainer: {
    marginBottom: 24,
  },
  // ✅ FIX: Hizalama sorunu düzeltildi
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
    marginTop: 16,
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
  textAreaInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    minHeight: 120,
  },
  textAreaInputFocused: {
    borderColor: "#5B98E8",
    borderWidth: 1,
  },
  inputText: {
    color: "#868C91",
    fontSize: 16,
  },
  placeholderText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#868C91",
  },
  charCount: {
    ...Typography.styles.bodySmallRegular,
    color: "#868C91",
    textAlign: "right",
    marginTop: 4,
  },
});
