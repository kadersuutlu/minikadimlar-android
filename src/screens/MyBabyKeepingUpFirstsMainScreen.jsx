// screens/MyBabyKeepingUpFirstsMainScreen.js
// FIX: handleSave → İleri tarihli ilk an kaydı engellendi
// FIX: Native Alert'ler yerine Beslenme Takibi ekranındaki özel uyarı modalı kullanılıyor

import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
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
  ComponentSpacing,
  Gap,
} from "../constants/Spacing";

import { scale, verticalScale, moderateScale } from "../utils/responsive";

import { useAuth } from "../context/AuthContext";

import CustomButton from "../components/CustomButton";
import PermissionModal from "../components/PermissionModal";
import BabySelectorBar from "../components/BabySelectorBar";
import {
  checkAndRequestCameraPermission,
  checkAndRequestMediaPermission,
} from "../utils/imagePickerHelper";

import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Notification from "../../assets/icons/Notification.svg";
import BabyFirstsIcon from "../../assets/icons/BabyFirsts.svg";
import BabyFirstsIconEmpty from "../../assets/icons/BabyFirstsIconEmpty.svg";
import ButtonPlus from "../../assets/icons/LargeButtonDegrade.svg";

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

const DatePickerColumn = ({
  data,
  selectedValue,
  onValueChange,
  format,
  colType,
}) => {
  const scrollRef = useRef(null);
  React.useEffect(() => {
    const idx = data.findIndex((i) => i === selectedValue);
    if (idx !== -1 && scrollRef.current)
      setTimeout(
        () =>
          scrollRef.current?.scrollTo({
            y: idx * ITEM_HEIGHT,
            animated: false,
          }),
        100,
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

const MyBabyKeepingUpFirstsMainScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    addFirstMoment,
    getFirstMoments,
    deleteFirstMoment,
    updateFirstMoment,
    getUnreadNotificationCount,
  } = useAuth();
  const [selectedBabyId, setSelectedBabyId] = useState(
    route.params?.babyId || babies?.[0]?.id,
  );
  const babyId = selectedBabyId;
  const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];

  useEffect(() => {
    if (route.params?.babyId && route.params.babyId !== selectedBabyId) {
      setSelectedBabyId(route.params.babyId);
    }
  }, [route.params?.babyId]);

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [momentTitle, setMomentTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [longPressCount, setLongPressCount] = useState(0);
  const [isNotesFocused, setIsNotesFocused] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Özel uyarı modalı (Beslenme Takibi ekranındaki "Eksik Bilgi" modalıyla aynı tasarım)
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertModalTitle, setAlertModalTitle] = useState("");
  const [alertModalMessage, setAlertModalMessage] = useState("");

  const showAlert = (title, message) => {
    setAlertModalTitle(title);
    setAlertModalMessage(message);
    setAlertModalVisible(true);
  };
  const swipeableRefs = useRef({});
  // Test 80: confirmDelete'in hızlı çift dokunmayla iki kez tetiklenmesini engeller
  const deleteInFlightRef = useRef(false);

  const [firstMomentRecords, setFirstMomentRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionModalType, setPermissionModalType] = useState("gallery");

  const titleInputRef = useRef(null);
  const notesInputRef = useRef(null);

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

  const editingMoment = route.params?.editingMoment;

  useEffect(() => {
    if (editingMoment) {
      setMomentTitle(editingMoment.title || "");
      setNotes(editingMoment.notes || "");
      setSelectedPhoto(editingMoment.photo || null);
      if (editingMoment.date) {
        const date = new Date(editingMoment.date);
        setSelectedDate(
          `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`,
        );
      }
    }
  }, [editingMoment]);

  const fetchFirstMoments = async () => {
    if (!babyId) return;
    setLoading(true);
    const result = await getFirstMoments(babyId);
    if (result.success) {
      let records = [];
      if (result.moments) {
        if (Array.isArray(result.moments)) records = result.moments;
        else if (result.moments.data && Array.isArray(result.moments.data))
          records = result.moments.data;
      }
      setFirstMomentRecords(records);
    } else {
      setFirstMomentRecords([]);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!babyId) {
      showAlert("Hata", "Bebek bilgisi bulunamadı.");
      return;
    }
    // Eksik alan varken Kaydet butonu pasif (basılamaz); burası yalnızca güvenlik kontrolü
    if (!momentTitle.trim() || !selectedDate) return;

    const parts = selectedDate.split(" ");
    const day = parseInt(parts[0]);
    const monthIndex = months.indexOf(parts[1]);
    const year = parseInt(parts[2]);
    const selectedDateObj = new Date(year, monthIndex, day);
    const todayDateOnly = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate(),
    );
    if (selectedDateObj > todayDateOnly) {
      showAlert("Geçersiz Tarih", "İleri tarihli kayıt eklenemez.");
      return;
    }

    const isEditing = editingMoment && editingMoment.id;
    setIsSaving(true);

    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const date = `${year}-${mm}-${dd}T00:00:00.000Z`;

    if (isEditing) {
      const result = await updateFirstMoment(editingMoment.id, {
        title: momentTitle.trim(),
        date,
        notes: notes.trim(),
        photo: selectedPhoto,
      });
      setIsSaving(false);
      if (result.success) {
        setMomentTitle("");
        setSelectedDate("");
        setNotes("");
        setSelectedPhoto(null);
        navigation.setParams({ editingMoment: undefined });
        fetchFirstMoments();
      } else {
        showAlert(
          "Kayıt Başarısız",
          result?.error ||
            "Kayıt güncellenirken bir hata oluştu. Lütfen tekrar deneyin.",
        );
      }
    } else {
      const result = await addFirstMoment(
        babyId,
        momentTitle.trim(),
        date,
        notes.trim(),
        selectedPhoto,
      );
      setIsSaving(false);
      if (result.success) {
        setMomentTitle("");
        setSelectedDate("");
        setNotes("");
        setSelectedPhoto(null);
        await fetchFirstMoments();
      } else {
        showAlert(
          "Kayıt Başarısız",
          result?.error ||
            "Kayıt eklenirken bir hata oluştu. Lütfen tekrar deneyin.",
        );
      }
    }
  };

  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (!recordToDelete || deleteInFlightRef.current) return;
    deleteInFlightRef.current = true;

    // Test 80: Sil onayından hemen sonra modal kapanır (diğer tracking ekranlarındaki
    // desenle aynı) — aksi halde modal, API isteği sürerken donmuş gibi görünüyor ve
    // hızlı çift dokunma ikinci bir silme isteği gönderebiliyordu.
    const toDeleteId = recordToDelete.id;
    setDeleteModalVisible(false);
    setRecordToDelete(null);

    const result = await deleteFirstMoment(toDeleteId);
    // Kayıt optimistic olarak kaldırılmadığı için (liste yalnızca fetch'te
    // yenileniyor) silme başarısız olsa da kayıt listede kalmaya devam eder;
    // kullanıcıya sadece neden silinmediğini bildiriyoruz (BabiesScreen'deki
    // silme hatası mesajıyla aynı üslup).
    if (!result?.success) {
      showAlert(
        "Silme Başarısız",
        result?.error || "Kayıt silinirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
    await fetchFirstMoments();
    deleteInFlightRef.current = false;
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  useEffect(() => {
    if (babyId) fetchFirstMoments();
  }, [babyId]);

  useFocusEffect(
    React.useCallback(() => {
      if (babyId) fetchFirstMoments();
    }, [babyId]),
  );

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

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

    await new Promise((resolve) =>
      setTimeout(resolve, Platform.OS === "ios" ? 500 : 100),
    );

    try {
      if (option === "library") {
        const hasPermission = await checkAndRequestMediaPermission();
        if (!hasPermission) {
          setPermissionModalType("gallery");
          setPermissionModalVisible(true);
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          setSelectedPhoto(result.assets[0].uri);
        }
      } else if (option === "camera") {
        const hasPermission = await checkAndRequestCameraPermission();
        if (!hasPermission) {
          setPermissionModalType("camera");
          setPermissionModalVisible(true);
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          setSelectedPhoto(result.assets[0].uri);
        }
      }
    } catch (error) {
      console.error("❌ Fotoğraf seçme hatası:", error);
    }
  };

  const handleRemovePhoto = () => setSelectedPhoto(null);

  const handleRecordPress = (record) => {
    navigation.navigate("MyBabyFirstMomentDetail", { record, babyId });
  };

  const handleLogoPress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) setLongPressCount(0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const days = generateArray(1, new Date(tempYear, tempMonth + 1, 0).getDate());
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2,
  );

  const isFormValid =
    momentTitle.trim() !== "" &&
    selectedDate.trim() !== "" &&
    babyId &&
    !isSaving;

  const renderRightActions = (record, index) => (
    <TouchableOpacity
      testID={`firsts_main_delete_button_${index}`}
      accessibilityLabel={`firsts_main_delete_button_${index}`}
      style={styles.deleteAction}
      onPress={() => handleDeletePress(record)}
      activeOpacity={0.8}
    >
      <DeleteIcon size={scale(24)} color={palette.white} />
      <Text style={styles.deleteActionText}>Sil</Text>
    </TouchableOpacity>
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
          testID="firsts_main_delete_confirm_title"
          accessibilityLabel="firsts_main_delete_confirm_title"
          style={styles.deleteModalTitle}
        >
          Silmek istediğine emin misin?
        </Text>
        <Text style={styles.deleteModalSubtitle}>Bu işlem geri alınmaz!</Text>
        <View style={styles.deleteModalButtons}>
          <TouchableOpacity
            testID="firsts_main_delete_confirm_button"
            accessibilityLabel="firsts_main_delete_confirm_button"
            style={styles.deleteModalButtonOutline}
            onPress={confirmDelete}
          >
            <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="firsts_main_delete_cancel_button"
            accessibilityLabel="firsts_main_delete_cancel_button"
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
                onPress={handleLogoPress}
                activeOpacity={DEVELOPER_MODE ? 0.7 : 1}
                style={{ flex: 1 }}
              >
                <Text
                  testID="firsts_main_title"
                  accessibilityLabel="firsts_main_title"
                  style={styles.title}
                >
                  İlklerin Takibi
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.notificationButton}
                onPress={handleNotificationPress}
              >
                <View style={{ position: "relative" }}>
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

        <BabySelectorBar
          babies={babies}
          selectedBabyId={selectedBabyId}
          onSelectBaby={(id) => setSelectedBabyId(id)}
          testIDPrefix="firsts_baby"
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => titleInputRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.inputLabel}>Bebeğinizin Unutulmaz Anı</Text>
                <TextInput
                  testID="firsts_main_title_input"
                  accessibilityLabel="firsts_main_title_input"
                  ref={titleInputRef}
                  style={[styles.inputField, styles.inputText]}
                  value={momentTitle}
                  onChangeText={setMomentTitle}
                  placeholder="Bebeğinizin unutulmaz anına bir başlık verin"
                  placeholderTextColor={palette.gray300}
                  returnKeyType="next"
                  maxLength={30}
                  autoCorrect={false}
                  autoCapitalize="none"
                  spellCheck={false}
                />
                <Text style={styles.titleCharCount}>
                  {momentTitle.length}/30
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="firsts_main_date_button"
                accessibilityLabel="firsts_main_date_button"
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

              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => notesInputRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.inputLabel}>Notlarınız</Text>
                <View
                  style={[
                    styles.textAreaInputContainer,
                    isNotesFocused && styles.textAreaInputFocused,
                  ]}
                >
                  <TextInput
                    testID="firsts_main_notes_input"
                    accessibilityLabel="firsts_main_notes_input"
                    ref={notesInputRef}
                    style={[
                      styles.textAreaInputInner,
                      styles.inputText,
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
                    autoCorrect={false}
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                  <Text style={styles.charCountInBox}>{notes.length}/200</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.photoSection}>
                {selectedPhoto ? (
                  <View style={styles.photoContainer}>
                    <Image
                      testID="firsts_main_selected_photo"
                      accessibilityLabel="firsts_main_selected_photo"
                      source={{ uri: selectedPhoto }}
                      style={styles.photoImage}
                    />
                    <TouchableOpacity
                      testID="firsts_main_remove_photo_button"
                      accessibilityLabel="firsts_main_remove_photo_button"
                      style={styles.removePhotoButton}
                      onPress={handleRemovePhoto}
                    >
                      <Text style={styles.removePhotoText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    testID="firsts_main_add_photo_button"
                    accessibilityLabel="firsts_main_add_photo_button"
                    style={styles.addPhotoButton}
                    onPress={handlePhotoModalOpen}
                    activeOpacity={0.9}
                  >
                    <View style={styles.addPhotoInnerContainer}>
                      <View style={styles.addPhotoCircle}>
                        <ButtonPlus width={scale(32)} height={scale(32)} />
                      </View>
                      <Text style={styles.addPhotoText}>Fotoğraf Ekle</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              <CustomButton
                testID="firsts_main_save_button"
                title={
                  isSaving
                    ? editingMoment
                      ? "Güncelleniyor..."
                      : "Kaydediliyor..."
                    : editingMoment
                      ? "Güncelle"
                      : "Kaydet"
                }
                onPress={handleSave}
                accessibilityLabel="firsts_main_save_button"
                variant={isFormValid ? "active" : "disabled"}
                disabled={!isFormValid}
                style={styles.saveButton}
                textStyle={styles.saveButtonText}
              />
            </View>

            <View style={styles.historySection}>
              <View style={styles.historyHeaderRow}>
                <Text style={styles.historyTitle}>İlklerin Geçmişi</Text>
                {currentBaby?.name && (
                  <View style={styles.babyBadge}>
                    <Text style={styles.babyBadgeText}>{currentBaby.name}</Text>
                  </View>
                )}
              </View>
              {loading ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>Yükleniyor...</Text>
                </View>
              ) : firstMomentRecords.length === 0 ? (
                <View style={styles.emptyState}>
                  <BabyFirstsIconEmpty
                    width={ComponentSpacing.emptyState.iconSize}
                    height={ComponentSpacing.emptyState.iconSize}
                  />
                  <Text
                    testID="firsts_main_empty_text"
                    accessibilityLabel="firsts_main_empty_text"
                    style={styles.emptyStateText}
                    numberOfLines={2}
                  >
                    {currentBaby?.name
                      ? `Henüz ${currentBaby.name} için bir ilk\nkaydetmediniz`
                      : "Henüz bebeğinizin bir ilkini\nkaydetmediniz"}
                  </Text>
                </View>
              ) : (
                firstMomentRecords.map((record, index) => (
                  <Swipeable
                    key={record.id || index}
                    ref={(ref) => (swipeableRefs.current[record.id] = ref)}
                    renderRightActions={() => renderRightActions(record, index)}
                    rightThreshold={40}
                    overshootRight={false}
                  >
                    <View>
                      <TouchableOpacity
                        testID={`firsts_main_record_item_${index}`}
                        accessibilityLabel={`firsts_main_record_item_${index}`}
                        style={styles.historyItem}
                        onPress={() => handleRecordPress(record)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.historyIconContainer}>
                          <BabyFirstsIcon
                            width={scale(44)}
                            height={scale(44)}
                          />
                        </View>
                        <View style={styles.historyItemContent}>
                          <View style={styles.historyTitleRow}>
                            <Text style={styles.historyItemTitle}>
                              {record.title}
                            </Text>
                            {currentBaby?.name && (
                              <View style={styles.recordBabyTag}>
                                <Text style={styles.recordBabyTagText}>
                                  {currentBaby.name}
                                </Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.historyItemDate}>
                            {formatDate(record.date)}
                          </Text>
                        </View>
                        <ArrowRight width={scale(24)} height={scale(24)} />
                      </TouchableOpacity>
                      {index < firstMomentRecords.length - 1 && (
                        <View style={styles.historyDivider} />
                      )}
                    </View>
                  </Swipeable>
                ))
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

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
              testID="firsts_main_date_picker_title"
              accessibilityLabel="firsts_main_date_picker_title"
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
            <CustomButton
              testID="firsts_main_date_picker_save_button"
              accessibilityLabel="firsts_main_date_picker_save_button"
              title="Kaydet"
              onPress={handleDateSave}
              variant="active"
              style={styles.modalSaveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>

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
            <TouchableOpacity
              testID="firsts_main_photo_camera_button"
              accessibilityLabel="firsts_main_photo_camera_button"
              style={styles.photoModalButton}
              onPress={() => handlePhotoOption("camera")}
            >
              <Text style={styles.photoModalButtonText}>Fotoğraf Çek</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="firsts_main_photo_library_button"
              accessibilityLabel="firsts_main_photo_library_button"
              style={styles.photoModalButton}
              onPress={() => handlePhotoOption("library")}
            >
              <Text style={styles.photoModalButtonText}>Kütüphaneden Seç</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="firsts_main_photo_cancel_button"
              accessibilityLabel="firsts_main_photo_cancel_button"
              style={[styles.photoModalButton, styles.photoModalButtonLast]}
              onPress={handlePhotoModalClose}
            >
              <Text style={styles.photoModalButtonText}>Vazgeç</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        <DeleteConfirmationModal />

        {/* ==================================== */}
        {/* ÖZEL UYARI / POPUP MODALI           */}
        {/* ==================================== */}
        <Modal
          isVisible={alertModalVisible}
          statusBarTranslucent
          onBackdropPress={() => setAlertModalVisible(false)}
          onBackButtonPress={() => setAlertModalVisible(false)}
          style={styles.centerModal}
          backdropOpacity={0.56}
          animationIn="fadeIn"
          animationOut="fadeOut"
          useNativeDriver
        >
          <View style={styles.deleteModalContent}>
            <WarningIcon size={scale(48)} />
            <Text
              testID="firsts_main_alert_title"
              accessibilityLabel="firsts_main_alert_title"
              style={styles.deleteModalTitle}
            >
              {alertModalTitle}
            </Text>
            <Text style={styles.deleteModalSubtitle}>{alertModalMessage}</Text>
            <View style={styles.alertModalButtonWrapper}>
              <TouchableOpacity
                testID="firsts_main_alert_confirm_button"
                accessibilityLabel="firsts_main_alert_confirm_button"
                style={styles.deleteModalButtonFilled}
                onPress={() => setAlertModalVisible(false)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.deleteModalButtonGradient}
                >
                  <Text style={styles.deleteModalButtonFilledText}>Tamam</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <PermissionModal
          visible={permissionModalVisible}
          onClose={() => setPermissionModalVisible(false)}
          type={permissionModalType}
        />

        {DEVELOPER_MODE && (
          <View style={styles.devModeBadge}>
            <Text style={styles.devModeBadgeText}>DEV MODE</Text>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
};

export default MyBabyKeepingUpFirstsMainScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FD" },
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
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: { width: scale(40) },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { width: scale(40), alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollViewContent: { flexGrow: 1 },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
    gap: verticalScale(12),
  },
  inputWrapper: { marginTop: 0 },
  inputLabel: {
    marginBottom: VerticalSpacing["2xs"],
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },
  inputField: {
    borderWidth: 0,
    borderRadius: scale(12),
    height: verticalScale(44),
    justifyContent: "center",
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  textAreaInputContainer: {
    borderWidth: 1,
    borderColor: "#5B98E8",
    borderRadius: scale(16),
    backgroundColor: palette.white,
    height: verticalScale(156),
    position: "relative",
    paddingTop: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: verticalScale(28),
  },
  textAreaInputInner: {
    flex: 1,
    width: "100%",
    height: "100%",
    padding: 0,
    textAlignVertical: "top",
    ...TextStyles.bodyMediumRegular,
  },
  charCountInBox: {
    position: "absolute",
    bottom: verticalScale(8),
    right: scale(12),
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
  },
  textAreaInputFocused: {
    borderColor: "#6781F5",
    borderWidth: 1.5,
  },
  inputText: { ...TextStyles.bodyMediumRegular, color: palette.gray500 },
  placeholderText: { color: palette.gray300 },
  titleCharCount: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: VerticalSpacing["2xs"],
  },
  photoSection: { alignItems: "center" },
  addPhotoButton: {
    width: "100%",
    height: verticalScale(190),
    borderRadius: scale(8),
    backgroundColor: palette.white,
    padding: scale(6),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  addPhotoInnerContainer: {
    flex: 1,
    width: "100%",
    height: "100%",
    borderRadius: scale(6),
    backgroundColor: "#FAFAFA",
    justifyContent: "center",
    alignItems: "center",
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
    ...TextStyles.bodyMediumMedium,
    color: "#6781F5",
  },
  photoContainer: { position: "relative", width: "100%" },
  photoImage: {
    width: "100%",
    height: verticalScale(190),
    borderRadius: scale(8),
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
  removePhotoText: { fontSize: moderateScale(18), color: palette.gray500 },
  saveButton: { marginTop: 0 },
  saveButtonText: { ...TextStyles.h6Medium, color: palette.white },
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
      android: { elevation: 4 },
    }),
  },
  historyHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
  },
  historyTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },
  babyBadge: {
    backgroundColor: "#F0F4FF",
    borderColor: "#D6E4FF",
    borderWidth: 1,
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(12),
  },
  babyBadgeText: {
    fontSize: scale(12),
    color: "#6781F5",
    fontWeight: "600",
  },
  historyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    marginBottom: VerticalSpacing["2xs"],
  },
  recordBabyTag: {
    backgroundColor: "#EFF3FF",
    borderColor: "#D6E4FF",
    borderWidth: 1,
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(6),
  },
  recordBabyTagText: {
    fontSize: scale(11),
    color: "#6781F5",
    fontWeight: "600",
  },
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
  historyItemContent: { flex: 1 },
  historyItemTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  historyItemDate: { ...TextStyles.bodySmallRegular, color: palette.gray400 },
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
  modalOverlay: { justifyContent: "flex-end", margin: 0 },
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
  pickerColumn: { flex: 1, height: "100%" },
  dayColumn: { flex: 0.8 },
  monthColumn: { flex: 1.2 },
  yearColumn: { flex: 1 },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  dateDayTextUnselected: { ...TextStyles.h7Medium, color: palette.gray200 },
  dateDayTextSelected: { ...TextStyles.h6Medium, color: palette.gray500 },
  dateMonthYearTextUnselected: {
    ...TextStyles.h6Medium,
    color: palette.gray200,
  },
  dateMonthYearTextSelected: { ...TextStyles.h5Medium, color: palette.gray500 },
  modalSaveButton: { marginTop: VerticalSpacing.xs },
  photoModalWrapper: {
    backgroundColor: palette.white,
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },
  photoModalButton: {
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },
  photoModalButtonLast: { borderBottomWidth: 0 },
  photoModalButtonText: { ...TextStyles.h6Medium, color: palette.gray500 },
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
  deleteModalButtonOutlineText: { ...TextStyles.h7Medium, color: "#6781F5" },
  deleteModalButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  deleteModalButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
  },
  deleteModalButtonFilledText: { ...TextStyles.h7Medium, color: palette.white },
  alertModalButtonWrapper: {
    flexDirection: "row",
    width: "100%",
    marginTop: VerticalSpacing.xl,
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
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
