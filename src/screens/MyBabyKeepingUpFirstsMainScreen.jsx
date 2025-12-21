// screens/MyBabyKeepingUpFirstsMainScreen.js
import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import Modal from "react-native-modal";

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

// Components
import CustomButton from "../components/CustomButton";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Notification from "../../assets/icons/Notification.svg";
import BabyFirstsIcon from "../../assets/icons/BabyFirsts.svg";
import BabyFirstsIconEmpty from "../../assets/icons/BabyFirstsIconEmpty.svg";
import ButtonPlus from "../../assets/icons/LargeButtonDegrade.svg";

// Developer Mode
const DEVELOPER_MODE = true;

const MyBabyKeepingUpFirstsMainScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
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
        { text: "İptal", style: "cancel" },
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
            <Text style={styles.title}>İlklerin Takibi</Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={scale(32)} height={scale(32)} />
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
                placeholderTextColor={palette.gray300}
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
                placeholderTextColor={palette.gray300}
                multiline
                maxLength={200}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{notes.length}/200</Text>
            </TouchableOpacity>

            {/* Photo Section */}
            <View style={styles.photoSection}>
              {selectedPhoto ? (
                <View style={styles.photoContainer}>
                  <Image
                    source={{ uri: selectedPhoto }}
                    style={[styles.photoImage, { width: width - scale(32) }]}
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
                    <ButtonPlus width={scale(32)} height={scale(32)} />
                  </View>
                  <Text style={styles.addPhotoText}>Fotoğraf Ekle</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Save Button */}
            <CustomButton
              title="Kaydet"
              onPress={handleSave}
              variant={isFormValid ? "active" : "disabled"}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>

          {/* History Section - Full width like Beslenme */}
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>İlklerin Geçmişi</Text>
            {firstMomentRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <BabyFirstsIconEmpty
                  width={ComponentSpacing.emptyState.iconSize}
                  height={ComponentSpacing.emptyState.iconSize}
                />
                <Text style={styles.emptyStateText} numberOfLines={2}>
                  {"Henüz bebeğinizin bir ilkini\nkaydetmediniz"}
                </Text>
              </View>
            ) : (
              firstMomentRecords.map((record, index) => (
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
                        <BabyFirstsIcon width={scale(44)} height={scale(44)} />
                      )}
                    </View>
                    <View style={styles.historyItemContent}>
                      <Text style={styles.historyItemTitle}>
                        {record.title}
                      </Text>
                      <Text style={styles.historyItemDate}>{record.date}</Text>
                    </View>
                    <ArrowRight width={scale(24)} height={scale(24)} />
                  </TouchableOpacity>
                  {index < firstMomentRecords.length - 1 && (
                    <View style={styles.historyDivider} />
                  )}
                </View>
              ))
            )}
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
            textStyle={styles.saveButtonText}
          />
        </View>
      </Modal>

      {/* Photo Options Modal */}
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

  // Content
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: VerticalSpacing["3xl"],
  },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
    backgroundColor: palette.white,
  },

  // Input Wrapper
  inputWrapper: {
    marginTop: VerticalSpacing.sm,
  },
  inputLabel: {
    marginBottom: VerticalSpacing["2xs"],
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
  textAreaInput: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
    minHeight: verticalScale(120),
    ...TextStyles.bodyMediumRegular,
  },
  textAreaInputFocused: {
    borderColor: palette.blue500 || "#5B98E8",
    borderWidth: 1,
  },
  inputText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
  },
  placeholderText: {
    color: palette.gray300,
  },
  charCount: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: VerticalSpacing["2xs"],
  },

  // Photo Section
  photoSection: {
    marginTop: VerticalSpacing.md,
    alignItems: "center",
  },
  addPhotoButton: {
    width: "100%",
    alignItems: "center",
    borderWidth: scale(12),
    borderColor: palette.gray50 || "#FAFAFA",
    borderRadius: scale(12),
    paddingVertical: VerticalSpacing.xl,
    backgroundColor: palette.white,
  },
  addPhotoCircle: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: VerticalSpacing.xs,
  },
  addPhotoText: {
    ...TextStyles.h7Regular,
    color: palette.gray400,
  },
  photoContainer: {
    position: "relative",
  },
  photoImage: {
    height: verticalScale(200),
    borderRadius: scale(12),
  },
  removePhotoButton: {
    position: "absolute",
    top: VerticalSpacing.xs,
    right: HorizontalSpacing.xs,
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: palette.white,
    justifyContent: "center",
    alignItems: "center",
  },
  removePhotoText: {
    fontSize: moderateScale(18),
    color: palette.gray500,
  },

  // Save Button
  saveButton: {
    marginTop: VerticalSpacing.xl,
  },
  saveButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // History Section - Full width like Beslenme
  historySection: {
    flex: 1,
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
  historyTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginLeft: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: ComponentSpacing.emptyState.paddingVertical,
    paddingHorizontal: ComponentSpacing.emptyState.paddingHorizontal,
    gap: ComponentSpacing.emptyState.gap,
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
  },

  // History Item
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(12),
    padding: HorizontalSpacing.md,
  },
  historyDivider: {
    height: 1,
    backgroundColor: palette.gray100 || "#E8E8E8",
    marginHorizontal: HorizontalSpacing.md,
  },
  historyIconContainer: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(12),
    backgroundColor: palette.white,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginRight: HorizontalSpacing.sm,
  },
  historyItemImage: {
    width: "100%",
    height: "100%",
  },
  historyItemContent: {
    flex: 1,
  },
  historyItemTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  historyItemDate: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
  },

  // Modal
  modalOverlay: {
    justifyContent: "flex-end",
    margin: 0,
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
    marginBottom: VerticalSpacing.xl,
  },
  pickerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.lg,
    gap: Gap["3xl"],
  },
  pickerRowSelected: {
    backgroundColor: palette.gray50 || "#F0F0F0",
    borderRadius: scale(12),
    marginHorizontal: 0,
  },
  pickerDay: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
    textAlign: "center",
    minWidth: scale(30),
  },
  pickerMonth: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
    textAlign: "center",
    minWidth: scale(80),
  },
  pickerYear: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
    textAlign: "center",
    minWidth: scale(50),
  },
  pickerTextSelected: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
  },
  modalSaveButton: {
    marginTop: VerticalSpacing.xs,
  },

  // Photo Modal
  photoModalWrapper: {
    backgroundColor: palette.white,
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },
  photoModalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
    marginBottom: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },
  photoModalButton: {
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },
  photoModalButtonLast: {
    borderBottomWidth: 0,
  },
  photoModalButtonText: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },

  // Developer Mode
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
