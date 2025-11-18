import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  StatusBar,
} from "react-native";
import React, { useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Notification from "../../assets/icons/Notification.svg";
import BabyFirstsIcon from "../../assets/icons/BabyFirsts.svg";
import BabyFirstsIconEmpty from "../../assets/icons/BabyFirstsIconEmpty.svg";
import ButtonPlus from "../../assets/icons/LargeButtonDegrade.svg";
import { Typography } from "../constants/Typography";
import Modal from "react-native-modal";
import { useAuth } from "../context/AuthContext";
import { moderateScale } from "react-native-size-matters";
import CustomButton from "../components/CustomButton";

const { width: screenWidth } = Dimensions.get("window");

// Developer Mode
const DEVELOPER_MODE = true;

const MyBabyKeepingUpFirstsMainScreen = () => {
  const navigation = useNavigation();
  const { addFirstMomentRecord, firstMomentRecords, clearFirstMomentRecords } =
    useAuth();

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [tempSelectedDate, setTempSelectedDate] = useState("");
  const [momentTitle, setMomentTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [longPressCount, setLongPressCount] = useState(0);
  const [isNotesFocused, setIsNotesFocused] = useState(false);

  const titleInputRef = useRef(null);
  const notesInputRef = useRef(null);

  const handleBackPress = () => navigation.goBack();

  // ✅ FIX: Yıl tekrarı düzeltildi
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

  const handlePhotoModalOpen = () => {
    setPhotoModalVisible(true);
    StatusBar.setBarStyle("light-content");
  };

  const handlePhotoModalClose = () => {
    setPhotoModalVisible(false);
    StatusBar.setBarStyle("dark-content");
  };

  const handlePhotoOption = async (option) => {
    handlePhotoModalClose();

    if (option === "library") {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setSelectedPhoto(result.assets[0].uri);
      }
    } else if (option === "camera") {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setSelectedPhoto(result.assets[0].uri);
      }
    }
  };

  const handleRemovePhoto = () => {
    setSelectedPhoto(null);
  };

  const handleSave = async () => {
    if (!momentTitle.trim() || !selectedDate) {
      Alert.alert("Uyarı", "Lütfen tüm alanları doldurun");
      return;
    }

    const recordData = {
      title: momentTitle.trim(),
      date: selectedDate,
      notes: notes.trim(),
      photo: selectedPhoto,
      createdAt: new Date().toISOString(),
    };

    const result = await addFirstMomentRecord(recordData);

    if (result.success) {
      setMomentTitle("");
      setSelectedDate("");
      setNotes("");
      setSelectedPhoto(null);
      Alert.alert("Başarılı", "İlk anınız kaydedildi!");
    }
  };

  const handleRecordPress = (record) => {
    navigation.navigate("MyBabyFirstMomentDetail", { record });
  };

  // Developer Mode
  const handleClearData = () => {
    Alert.alert(
      "Verileri Temizle",
      "Tüm ilk anlar kayıtlarını silmek istediğinizden emin misiniz?",
      [
        {
          text: "İptal",
          style: "cancel",
        },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            const result = await clearFirstMomentRecords();
            if (result.success) {
              Alert.alert("Başarılı", "Tüm kayıtlar silindi");
            }
          },
        },
      ]
    );
  };

  const handleLogoPress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) {
      handleClearData();
      setLongPressCount(0);
    }
  };

  const isFormValid = momentTitle.trim() !== "" && selectedDate.trim() !== "";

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
            <Text style={[Typography.styles.h5Semibold, styles.title]}>
              İlklerin Takibi
            </Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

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
            {/* Title Input */}
            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={() => titleInputRef.current?.focus()}
              activeOpacity={1}
            >
              <Text style={styles.inputLabel}>Bebeğinizin Unutulmaz Anı</Text>
              <TextInput
                ref={titleInputRef}
                style={[styles.inputField, styles.inputText]}
                value={momentTitle}
                onChangeText={setMomentTitle}
                placeholder="Bebeğinizin unutulmaz anına bir başlık verin"
                placeholderTextColor="#868C91"
                returnKeyType="next"
                onSubmitEditing={() => handleDateModalOpen()}
              />
            </TouchableOpacity>

            {/* Date Input */}
            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={handleDateModalOpen}
            >
              <Text style={styles.inputLabel}>Tarih</Text>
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

            {/* Notes Input */}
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
                ]}
                value={notes}
                onChangeText={setNotes}
                onFocus={() => setIsNotesFocused(true)}
                onBlur={() => setIsNotesFocused(false)}
                placeholder="Bebeğinizin unutulmaz anının detaylarını buraya ekleyebilirsiniz."
                placeholderTextColor="#868C91"
                multiline
                maxLength={200}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{notes.length}/200</Text>
            </TouchableOpacity>

            {/* Photo Section - ✅ FIX: Border eklendi */}
            <View style={styles.photoSection}>
              {selectedPhoto ? (
                <View style={styles.photoContainer}>
                  <Image
                    source={{ uri: selectedPhoto }}
                    style={styles.photoImage}
                  />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={handleRemovePhoto}
                  >
                    <Text style={styles.removePhotoText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addPhotoButton}
                  onPress={handlePhotoModalOpen}
                >
                  <View style={styles.addPhotoCircle}>
                    <ButtonPlus width={32} height={32} />
                  </View>
                  <Text style={styles.addPhotoText}>Fotoğraf Ekle</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Save Button - ✅ FIX: h6Medium text */}
            <CustomButton
              title="Kaydet"
              onPress={handleSave}
              variant={isFormValid ? "active" : "desible"}
              style={styles.saveButton}
              textStyle={[
                Typography.styles.h6Medium,
                { fontSize: 18 },
                { color: "white" },
              ]}
            />

            {/* History Section - ✅ FIX: Tek card yapısı, çizgilerle ayrılma */}
            <View style={styles.historySection}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>İlklerin Geçmişi</Text>
                {DEVELOPER_MODE && firstMomentRecords.length > 0 && (
                  <TouchableOpacity
                    onPress={handleClearData}
                    style={styles.clearButton}
                  >
                    <Text style={styles.clearButtonText}>Temizle</Text>
                  </TouchableOpacity>
                )}
              </View>

              {firstMomentRecords.length === 0 ? (
                <View style={styles.emptyState}>
                  <BabyFirstsIconEmpty width={60} height={60} />
                  <Text style={styles.emptyStateText}>
                    Henüz bebeğinizin bir ilkini kaydetmediniz
                  </Text>
                </View>
              ) : (
                <View style={styles.historyCard}>
                  {firstMomentRecords.map((record, index) => (
                    <View key={record.id}>
                      <TouchableOpacity
                        style={styles.historyItem}
                        onPress={() => handleRecordPress(record)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.historyIconContainer}>
                          {record.photo ? (
                            <Image
                              source={{ uri: record.photo }}
                              style={styles.historyItemImage}
                            />
                          ) : (
                            <BabyFirstsIcon width={44} height={44} />
                          )}
                        </View>
                        <View style={styles.historyItemContent}>
                          <Text style={styles.historyItemTitle}>
                            {record.title}
                          </Text>
                          <Text style={styles.historyItemDate}>
                            {record.date}
                          </Text>
                        </View>
                        <ArrowRight width={24} height={24} />
                      </TouchableOpacity>
                      {/* Çizgi - son item hariç */}
                      {index < firstMomentRecords.length - 1 && (
                        <View style={styles.historyDivider} />
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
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

          <CustomButton
            title="Kaydet"
            onPress={handleDateSave}
            variant="active"
            style={styles.modalSaveButton}
            textStyle={[
              Typography.styles.h6Medium,
              { fontSize: 18 },
              { color: "white" },
            ]}
          />
        </View>
      </Modal>

      {/* Photo Options Modal - ✅ FIX: Tasarıma uygun stil */}
      <Modal
        isVisible={photoModalVisible}
        onBackdropPress={handlePhotoModalClose}
        style={styles.modalOverlay}
        backdropOpacity={0.56}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        useNativeDriver
        statusBarTranslucent
      >
        <View style={styles.photoModalWrapper}>
          <View style={styles.modalHandle} />
          <Text style={styles.photoModalTitle}>Fotoğraf Çek</Text>

          <TouchableOpacity
            style={styles.photoModalButton}
            onPress={() => handlePhotoOption("library")}
          >
            <Text style={styles.photoModalButtonText}>Kütüphaneden Seç</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.photoModalButton, styles.photoModalButtonLast]}
            onPress={() => handlePhotoOption("cancel")}
          >
            <Text style={styles.photoModalButtonText}>Vazgeç</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Developer Mode Badge */}
      {DEVELOPER_MODE && (
        <View style={styles.devModeBadge}>
          <Text style={styles.devModeBadgeText}>DEV MODE</Text>
        </View>
      )}
    </View>
  );
};

export default MyBabyKeepingUpFirstsMainScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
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
  title: { color: "#363F48", flex: 1, textAlign: "center" },
  notificationButton: { width: 40, alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingBottom: 40 },
  content: { paddingHorizontal: 16, paddingTop: 30 },
  inputWrapper: { marginTop: 12 },
  inputLabel: {
    marginBottom: 4,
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
    ...Typography.styles.bodyMediumRegular,
  },
  textAreaInputFocused: {
    borderColor: "#5B98E8",
    borderWidth: 1,
  },
  inputText: { ...Typography.styles.bodyMediumRegular, color: "#868C91" },
  placeholderText: { color: "#868C91" },
  charCount: {
    ...Typography.styles.bodySmallRegular,
    color: "#868C91",
    textAlign: "right",
    marginTop: 4,
  },
  // ✅ FIX: Fotoğraf Ekle kutusu - border eklendi
  photoSection: {
    marginTop: 16,
    alignItems: "center",
  },
  addPhotoButton: {
    width: "100%",
    height: moderateScale(180),
    alignItems: "center",
    borderWidth: 12,
    borderColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 24,
    backgroundColor: "#FAFAFA",
  },
  addPhotoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 0,
  },
  addPhotoIcon: { fontSize: 32, color: "#fff", fontWeight: "300" },
  addPhotoText: {
    ...Typography.styles.h7Regular,
    color: "#5E656D",
  },
  photoContainer: { position: "relative" },
  photoImage: {
    width: screenWidth - 32,
    height: 200,
    borderRadius: 12,
  },
  removePhotoButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  removePhotoText: { fontSize: 18, color: "#363F48" },
  saveButton: { color: "white", marginTop: 24 },
  historySection: { marginTop: 32 },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  historyTitle: {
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
  emptyState: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: "#fff",
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    borderWidth: 1,
    borderColor: "#fff",
  },
  emptyStateText: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginTop: 16,
  },
  // ✅ FIX: Tek card yapısı - çizgilerle ayrılma
  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "#E8E8E8",
    overflow: "hidden",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
  },
  historyDivider: {
    height: 1,
    backgroundColor: "#E8E8E8",
    marginHorizontal: 16,
  },
  historyIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginRight: 12,
  },
  historyItemImage: {
    width: "100%",
    height: "100%",
  },
  historyItemContent: { flex: 1 },
  historyItemTitle: {
    ...Typography.styles.bodyMediumMedium,
    color: "#363F48",
    marginBottom: 4,
  },
  historyItemDate: {
    ...Typography.styles.bodySmallRegular,
    color: "#5E656D",
  },

  modalOverlay: { justifyContent: "flex-end", margin: 0 },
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
  pickerContainer: { marginBottom: 24 },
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
  modalSaveButton: {
    color: "white",
    marginTop: 8,
  },
  // ✅ FIX: Fotoğraf modal stilini düzelttim
  photoModalWrapper: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  photoModalTitle: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
    textAlign: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  photoModalButton: {
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  photoModalButtonLast: {
    borderBottomWidth: 0,
  },
  photoModalButtonText: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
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
