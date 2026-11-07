import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  StatusBar,
  Keyboard,
  Modal as RNModal,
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
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";

import {
  validateTrackingDate,
  getLocalDateString,
} from "../utils/dateValidation";
import {
  sortGrowthRecordsByDateDesc,
  parseGrowthValue,
  validateGrowthRange,
  GROWTH_VALUE_MAX_LENGTH,
} from "../utils/growthValidation";
import BabySelectorBar from "../components/BabySelectorBar";
import AppAlertModal from "../components/AppAlertModal";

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

const EditIcon = ({ size = 24, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11.11 4.2H9.53C5.58 4.2 4 5.78 4 9.73v4.74C4 18.42 5.58 20 9.53 20h4.74c3.95 0 5.53-1.58 5.53-5.53v-1.58M15.09 5L8.87 11.23c-.24.24-.48.7-.52 1.04l-.34 2.38c-.13.86.48 1.46 1.34 1.34l2.38-.34c.33-.05.8-.28 1.04-.52L19 8.91c1.07-1.07 1.58-2.32 0-3.9-1.58-1.58-2.83-1.08-3.91 0zM14.2 5.9c.53 1.89 2.01 3.36 3.9 3.9"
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
    updateHeightMeasurement,
    updateWeightMeasurement,
    updateHeadCircumferenceMeasurement,
    getUnreadNotificationCount,
  } = useAuth();

  const [selectedBabyId, setSelectedBabyId] = useState(
    route.params?.babyId || babies?.[0]?.id,
  );
  const selectedBaby =
    babies?.find((b) => b.id === selectedBabyId) || babies?.[0];

  useEffect(() => {
    if (route.params?.babyId && route.params.babyId !== selectedBabyId) {
      setSelectedBabyId(route.params.babyId);
    }
  }, [route.params?.babyId]);

  const [activeTab, setActiveTab] = useState("boy");
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [valueInput, setValueInput] = useState("");
  const [longPressCount, setLongPressCount] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  // Düzenleme (Edit) modalı stateleri
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [editValueInput, setEditValueInput] = useState("");
  const [editSelectedDate, setEditSelectedDate] = useState("");
  const [editDateModalVisible, setEditDateModalVisible] = useState(false);
  const [editTempDay, setEditTempDay] = useState(new Date().getDate());
  const [editTempMonth, setEditTempMonth] = useState(new Date().getMonth());
  const [editTempYear, setEditTempYear] = useState(new Date().getFullYear());
  const [isEditSaving, setIsEditSaving] = useState(false);

  const swipeableRefs = useRef({});
  // Test 80: confirmDelete'in hızlı çift dokunmayla iki kez tetiklenmesini engeller
  const deleteInFlightRef = useRef(false);
  // Eski/yarış durumundaki istek sonuçlarının güncel listeyi ezmesini engeller
  const fetchRequestIdRef = useRef(0);

  const [heightRecords, setHeightRecords] = useState([]);
  const [weightRecords, setWeightRecords] = useState([]);
  const [headRecords, setHeadRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Uygulama içi uyarı popup'ı (native Alert yerine — GROWTH-018/019)
  const [alertState, setAlertState] = useState({
    visible: false,
    title: "",
    message: "",
  });
  const showAlert = (title, message) =>
    setAlertState({ visible: true, title, message });
  const hideAlert = () => setAlertState((s) => ({ ...s, visible: false }));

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

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  const handleSave = async () => {
    if (!selectedBabyId) {
      showAlert("Hata", "Bebek bilgisi bulunamadı.");
      return;
    }
    if (!selectedDate) {
      showAlert("Eksik Bilgi", "Lütfen bir tarih seçin.");
      return;
    }
    if (!valueInput) {
      showAlert("Eksik Bilgi", "Lütfen bir değer girin.");
      return;
    }

    // GROWTH-013: biçim + uzunluk kontrolü kayıttan önce de yapılır
    // (yapıştırma vb. ile maxLength aşılsa bile API'ye gönderilmez).
    const { value: numericValue, error: valueError } =
      parseGrowthValue(valueInput);
    if (valueError) {
      showAlert("Geçersiz Değer", valueError);
      return;
    }

    // GROWTH-005/010: ölçüm türüne göre alt/üst sınır
    const rangeError = validateGrowthRange(activeTab, numericValue);
    if (rangeError) {
      showAlert("Geçersiz Ölçüm Değeri", rangeError);
      return;
    }

    const parts = selectedDate.split(" ");
    const day = parseInt(parts[0]);
    const monthIndex = months.indexOf(parts[1]);
    const year = parseInt(parts[2]);

    const localDate = new Date(year, monthIndex, day);
    const dateStr = getLocalDateString(localDate);
    const today = new Date();
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    if (localDate > todayDate) {
      showAlert("Geçersiz Tarih", "Gelecek tarihli kayıt eklenemez.");
      return;
    }

    const baby = babies.find((b) => b.id === selectedBabyId) ?? babies[0];
    const dateError = validateTrackingDate(dateStr, baby?.birthDate);
    if (dateError) {
      showAlert("Geçersiz Tarih", dateError);
      return;
    }

    setIsSaving(true);

    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateISO = `${year}-${mm}-${dd}T00:00:00.000Z`;

    let result;
    if (activeTab === "boy") {
      result = await addHeightMeasurement(
        selectedBabyId,
        numericValue,
        dateISO,
      );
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
      showAlert(
        "Kayıt Başarısız",
        result?.error ||
          "Ölçüm kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  // Backend yanıtı dizi, { data: [] }, { content: [] } veya [{ data: [] }]
  // şeklinde gelebilir; hepsini düz diziye çevirir.
  const normalizeRecords = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      if (raw.length > 0 && Array.isArray(raw[0]?.data)) return raw[0].data;
      return raw;
    }
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.content)) return raw.content;
    if (Array.isArray(raw.records)) return raw.records;
    return [];
  };

  const fetchRecordsForActiveTab = async () => {
    if (!selectedBabyId) return;
    const requestId = ++fetchRequestIdRef.current;
    setLoading(true);

    try {
      let result;
      if (activeTab === "boy") {
        result = await getHeightMeasurements(selectedBabyId);
        if (requestId !== fetchRequestIdRef.current) return;
        if (result.success) setHeightRecords(normalizeRecords(result.records));
      } else if (activeTab === "kilo") {
        result = await getWeightMeasurements(selectedBabyId);
        if (requestId !== fetchRequestIdRef.current) return;
        if (result.success) {
          const recordsWithKg = normalizeRecords(result.records)
            .filter((record) => record.weight != null)
            .map((record) => ({
              ...record,
              weightKg: (record.weight / 1000).toFixed(1),
            }));
          setWeightRecords(recordsWithKg);
        }
      } else {
        result = await getHeadCircumferenceMeasurements(selectedBabyId);
        if (requestId !== fetchRequestIdRef.current) return;
        if (result.success) setHeadRecords(normalizeRecords(result.records));
      }
      if (result && !result.success) {
        console.warn("Büyüme kayıtları alınamadı:", result.error);
      }
    } finally {
      if (requestId === fetchRequestIdRef.current) setLoading(false);
    }
  };

  const handleDeletePress = (record) => {
    setRecordToDelete({ ...record, type: activeTab });
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (!recordToDelete || deleteInFlightRef.current) return;
    deleteInFlightRef.current = true;

    // Test 80: Sil onayından hemen sonra modal kapanır (diğer tracking ekranlarındaki
    // desenle aynı) — aksi halde modal, API isteği sürerken donmuş gibi görünüyor ve
    // hızlı çift dokunma ikinci bir silme isteği gönderebiliyordu.
    const toDelete = recordToDelete;
    setDeleteModalVisible(false);
    setRecordToDelete(null);

    let result;
    if (toDelete.type === "boy")
      result = await deleteHeightMeasurement(toDelete.id);
    else if (toDelete.type === "kilo")
      result = await deleteWeightMeasurement(toDelete.id);
    else result = await deleteHeadCircumferenceMeasurement(toDelete.id);

    if (result.success) {
      delete swipeableRefs.current[toDelete.id];
      await fetchRecordsForActiveTab();
    } else {
      // Kayıt optimistic olarak kaldırılmadığı için (liste yalnızca başarıda
      // yenileniyor) burada listeyi geri almak gerekmiyor; kullanıcıya sadece
      // neden silinmediğini bildiriyoruz (BabiesScreen'deki silme hatası
      // mesajıyla aynı üslup).
      showAlert(
        "Silme Başarısız",
        result?.error || "Ölçüm silinirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
    deleteInFlightRef.current = false;
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const handleEditPress = (record) => {
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
    setEditingRecord({ ...record, type: activeTab });

    let rawVal = "";
    let rawDateStr = "";
    if (activeTab === "boy") {
      rawVal = record.height != null ? String(record.height) : "";
      rawDateStr = record.heightDate;
    } else if (activeTab === "kilo") {
      rawVal = record.weightKg != null ? String(record.weightKg) : record.weight != null ? String((record.weight / 1000).toFixed(1)) : "";
      rawDateStr = record.weightDate;
    } else {
      rawVal = record.headCircumference != null ? String(record.headCircumference) : "";
      rawDateStr = record.headCircumferenceDate;
    }

    setEditValueInput(rawVal);

    if (rawDateStr) {
      const d = new Date(rawDateStr);
      if (!isNaN(d.getTime())) {
        const day = d.getDate();
        const month = d.getMonth();
        const year = d.getFullYear();
        setEditTempDay(day);
        setEditTempMonth(month);
        setEditTempYear(year);
        setEditSelectedDate(`${day} ${months[month]} ${year}`);
      } else {
        const now = new Date();
        setEditTempDay(now.getDate());
        setEditTempMonth(now.getMonth());
        setEditTempYear(now.getFullYear());
        setEditSelectedDate(`${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`);
      }
    } else {
      const now = new Date();
      setEditTempDay(now.getDate());
      setEditTempMonth(now.getMonth());
      setEditTempYear(now.getFullYear());
      setEditSelectedDate(`${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`);
    }

    setIsEditModalVisible(true);
  };

  const handleEditSave = async () => {
    if (!editingRecord || isEditSaving) return;

    if (!editSelectedDate) {
      showAlert("Tarih Eksik", "Lütfen bir ölçüm tarihi seçin.");
      return;
    }

    const { value: numericValue, error: valueError } = parseGrowthValue(editValueInput);
    if (valueError) {
      showAlert("Geçersiz Değer", valueError);
      return;
    }

    const rangeError = validateGrowthRange(editingRecord.type || activeTab, numericValue);
    if (rangeError) {
      showAlert("Geçersiz Ölçüm Değeri", rangeError);
      return;
    }

    const parts = editSelectedDate.split(" ");
    const day = parseInt(parts[0], 10);
    const monthIndex = months.indexOf(parts[1]);
    const year = parseInt(parts[2], 10);

    const localDate = new Date(year, monthIndex, day);
    const dateStr = getLocalDateString(localDate);
    const today = new Date();
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (localDate > todayDate) {
      showAlert("Geçersiz Tarih", "Gelecek tarihli kayıt eklenemez.");
      return;
    }

    const baby = babies.find((b) => b.id === selectedBabyId) ?? babies[0];
    const dateError = validateTrackingDate(dateStr, baby?.birthDate);
    if (dateError) {
      showAlert("Geçersiz Tarih", dateError);
      return;
    }

    setIsEditSaving(true);

    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateISO = `${year}-${mm}-${dd}T00:00:00.000Z`;

    let result;
    const recType = editingRecord.type || activeTab;
    if (recType === "boy") {
      result = await updateHeightMeasurement(
        editingRecord.id,
        numericValue,
        dateISO,
        selectedBabyId,
        editingRecord,
      );
    } else if (recType === "kilo") {
      const weightInGrams = Math.round(numericValue * 1000);
      result = await updateWeightMeasurement(
        editingRecord.id,
        weightInGrams,
        dateISO,
        selectedBabyId,
        editingRecord,
      );
    } else {
      result = await updateHeadCircumferenceMeasurement(
        editingRecord.id,
        numericValue,
        dateISO,
        selectedBabyId,
        editingRecord,
      );
    }

    setIsEditSaving(false);

    if (result.success) {
      setIsEditModalVisible(false);
      setEditingRecord(null);
      setEditValueInput("");
      setEditSelectedDate("");
      await fetchRecordsForActiveTab();
    } else {
      showAlert(
        "Güncelleme Başarısız",
        result?.error || "Ölçüm güncellenirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  const cancelEdit = () => {
    setIsEditModalVisible(false);
    setEditingRecord(null);
    setEditValueInput("");
    setEditSelectedDate("");
  };

  // ====================================
  // HELPERS
  // ====================================

  // Liste ve "Son Ölçülen" backend'in dönüş (ekleme) sırasına değil, ÖLÇÜM TARİHİNE
  // göre belirlenir: en yeni tarihli kayıt en üstte / "Son Ölçülen" olur.
  const getRecords = () => {
    if (activeTab === "boy")
      return sortGrowthRecordsByDateDesc(heightRecords, "heightDate");
    if (activeTab === "kilo")
      return sortGrowthRecordsByDateDesc(weightRecords, "weightDate");
    return sortGrowthRecordsByDateDesc(headRecords, "headCircumferenceDate");
  };

  const getLastValue = () => {
    const records = getRecords();
    if (records.length === 0) return activeTab === "kilo" ? "0.0 kg" : "0.0 cm";
    const last = records[0];
    if (activeTab === "kilo")
      return last.weightKg ? `${last.weightKg} kg` : "0.0 kg";
    if (activeTab === "boy")
      return last.height ? `${last.height} cm` : "0.0 cm";
    return last.headCircumference ? `${last.headCircumference} cm` : "0.0 cm";
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "";
    const [datePart] = dateString.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    return `${day} ${months[month - 1]} ${year}`;
  };

  // ====================================
  // EFFECTS
  // ====================================

  useEffect(() => {
    // Bebek değişince önceki bebeğin kayıtları ekranda kalmasın
    setHeightRecords([]);
    setWeightRecords([]);
    setHeadRecords([]);
    setValueInput("");
    setSelectedDate("");
  }, [selectedBabyId]);

  useEffect(() => {
    if (selectedBabyId) fetchRecordsForActiveTab();
  }, [selectedBabyId, activeTab]);

  useFocusEffect(
    React.useCallback(() => {
      if (selectedBabyId) fetchRecordsForActiveTab();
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

  // ====================================
  // UI HANDLERS
  // ====================================

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  // FIX: Tab değişince formu sıfırla — aynı veri diğer sekmelerde görünmesin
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
  const handleTitlePress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) {
      setLongPressCount(0);
    }
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const days = generateArray(1, new Date(tempYear, tempMonth + 1, 0).getDate());
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2,
  );

  // ====================================
  // RENDER FUNCTIONS
  // ====================================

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

  const renderRightActions = (record, index) => (
    <View style={styles.rightActionsContainer}>
      <TouchableOpacity
        testID={`growth_tracking_edit_button_${index}`}
        accessibilityLabel={`growth_tracking_edit_button_${index}`}
        style={styles.editAction}
        onPress={() => handleEditPress(record)}
        activeOpacity={0.8}
      >
        <EditIcon size={scale(22)} color={palette.white} />
        <Text style={styles.editActionText}>Düzenle</Text>
      </TouchableOpacity>
      <TouchableOpacity
        testID={`growth_tracking_delete_button_${index}`}
        accessibilityLabel={`growth_tracking_delete_button_${index}`}
        style={styles.deleteAction}
        onPress={() => handleDeletePress(record)}
        activeOpacity={0.8}
      >
        <DeleteIcon size={scale(22)} color={palette.white} />
        <Text style={styles.deleteActionText}>Sil</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRecordItem = ({ item, index }) => {
    if (!item || typeof item !== "object") return null;
    let value, date;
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
        ref={(ref) => (swipeableRefs.current[item.id] = ref)}
        renderRightActions={() => renderRightActions(item, index)}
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
            <View style={styles.historyTitleRow}>
              <Text style={styles.recordType}>
                {activeTab === "boy"
                  ? "Boy"
                  : activeTab === "kilo"
                    ? "Kilo"
                    : "Baş Çevresi"}
              </Text>
              {selectedBaby?.name && (
                <View style={styles.recordBabyTag}>
                  <Text style={styles.recordBabyTagText}>{selectedBaby.name}</Text>
                </View>
              )}
            </View>
            <Text style={styles.recordValue}>
              {value} {activeTab === "kilo" ? "kg" : "cm"}
            </Text>
          </View>
          <Text style={styles.recordDate}>{date}</Text>
        </View>
      </Swipeable>
    );
  };

  // FIX: onPress'e handleTabChange kullanılıyor (eski: setActiveTab)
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

  const editDays = generateArray(1, new Date(editTempYear, editTempMonth + 1, 0).getDate());

  const renderEditDateModal = () => (
    <Modal
      isVisible={editDateModalVisible}
      onBackdropPress={() => setEditDateModalVisible(false)}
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
          testID="growth_tracking_edit_date_picker_title"
          accessibilityLabel="growth_tracking_edit_date_picker_title"
          style={styles.datePickerTitle}
        >
          Tarih Seç
        </Text>
        <View style={styles.pickerContainer}>
          <View style={styles.pickerSelector} />
          <View style={styles.pickersRow}>
            <DatePickerColumn
              data={editDays}
              selectedValue={editTempDay}
              onValueChange={setEditTempDay}
              format={(v) => v.toString().padStart(2, "0")}
              colType="day"
            />
            <DatePickerColumn
              data={generateArray(0, 11)}
              selectedValue={editTempMonth}
              onValueChange={setEditTempMonth}
              format={(v) => months[v]}
              colType="month"
            />
            <DatePickerColumn
              data={years}
              selectedValue={editTempYear}
              onValueChange={setEditTempYear}
              format={(v) => v.toString()}
              colType="year"
            />
          </View>
        </View>
        <TouchableOpacity
          testID="growth_tracking_edit_date_picker_save_button"
          accessibilityLabel="growth_tracking_edit_date_picker_save_button"
          style={styles.saveButton}
          onPress={() => {
            setEditSelectedDate(`${editTempDay} ${months[editTempMonth]} ${editTempYear}`);
            setEditDateModalVisible(false);
          }}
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

  const renderEditRecordModal = () => {
    if (!editingRecord) return null;
    const type = editingRecord.type || activeTab;
    const isEditFormValid =
      editSelectedDate.trim() !== "" &&
      editValueInput.trim() !== "" &&
      !isEditSaving;

    return (
      <RNModal
        visible={isEditModalVisible && !editDateModalVisible && !alertState.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelEdit}
        statusBarTranslucent={true}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.rnModalOverlay}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.rnModalBackdrop}>
              <TouchableWithoutFeedback onPress={(e) => e.stopPropagation?.()}>
                <View style={styles.editModalContent}>
                  <Text
                    testID="growth_tracking_edit_modal_title"
                    accessibilityLabel="growth_tracking_edit_modal_title"
                    style={styles.editModalTitle}
                  >
                    {type === "boy"
                      ? "Boy Ölçümünü Düzenle"
                      : type === "kilo"
                        ? "Kilo Ölçümünü Düzenle"
                        : "Baş Çevresini Düzenle"}
                  </Text>

                  <TouchableOpacity
                    testID="growth_tracking_edit_date_input"
                    accessibilityLabel="growth_tracking_edit_date_input"
                    style={styles.editInputWrapper}
                    onPress={() => {
                      Keyboard.dismiss();
                      setEditDateModalVisible(true);
                    }}
                  >
                    <Text style={styles.inputLabel}>Ölçüm Tarihi</Text>
                    <View style={styles.inputField}>
                      <Text
                        style={[
                          styles.inputText,
                          !editSelectedDate && styles.placeholderText,
                        ]}
                      >
                        {editSelectedDate || "Tarih Seçin"}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.editInputWrapper}>
                    <Text style={styles.inputLabel}>
                      {type === "boy"
                        ? "Boy (cm)"
                        : type === "kilo"
                          ? "Kilo (kg)"
                          : "Baş Çevresi (cm)"}
                    </Text>
                    <TextInput
                      testID="growth_tracking_edit_value_input"
                      accessibilityLabel="growth_tracking_edit_value_input"
                      style={[styles.inputField, styles.inputText]}
                      value={editValueInput}
                      onChangeText={setEditValueInput}
                      placeholder={type === "kilo" ? "Örn: 9.5" : "Örn: 74"}
                      placeholderTextColor={palette.gray300}
                      keyboardType="decimal-pad"
                      maxLength={GROWTH_VALUE_MAX_LENGTH}
                      returnKeyType="done"
                    />
                  </View>

                  <View style={styles.editModalButtons}>
                    <TouchableOpacity
                      testID="growth_tracking_edit_cancel_button"
                      accessibilityLabel="growth_tracking_edit_cancel_button"
                      style={styles.editModalButtonOutline}
                      onPress={cancelEdit}
                    >
                      <Text style={styles.editModalButtonOutlineText}>Vazgeç</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="growth_tracking_edit_save_button"
                      accessibilityLabel="growth_tracking_edit_save_button"
                      style={styles.editModalButtonFilled}
                      onPress={handleEditSave}
                      disabled={!isEditFormValid}
                      activeOpacity={isEditFormValid ? 0.8 : 1}
                    >
                      <LinearGradient
                        colors={
                          isEditFormValid
                            ? palette.gradients.gradient1
                            : ["#A3B2F5", "#A3C9F5"]
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.editModalButtonGradient}
                      >
                        <Text style={styles.editModalButtonFilledText}>
                          {isEditSaving ? "Kaydediliyor..." : "Güncelle"}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </RNModal>
    );
  };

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
              >
                <ArrowLeft width={scale(24)} height={scale(24)} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleTitlePress}
                activeOpacity={1}
                style={{ flex: 1 }}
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
          testIDPrefix="growth_tracking_baby"
        />

        <View style={styles.tabContainer}>
          {renderTabButton("boy", "Boy", "growth_tracking_tab_height")}
          {renderTabButton("kilo", "Kilo", "growth_tracking_tab_weight")}
          {renderTabButton("bas", "Baş Çevresi", "growth_tracking_tab_head")}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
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
                  testID="growth_tracking_value_input"
                  accessibilityLabel="growth_tracking_value_input"
                  ref={valueInputRef}
                  style={[styles.inputField, styles.inputText]}
                  value={valueInput}
                  onChangeText={setValueInput}
                  placeholder={
                    isKeyboardVisible
                      ? activeTab === "kilo"
                        ? "kg"
                        : "cm"
                      : activeTab === "boy"
                        ? "Bebeğinizin Boyunu Yazın (cm)"
                        : activeTab === "kilo"
                          ? "Bebeğinizin Kilosunu Yazın (kg)"
                          : "Bebeğinizin Baş Ölçüsünü Yazın (cm)"
                  }
                  placeholderTextColor={palette.gray300}
                  keyboardType="decimal-pad"
                  maxLength={GROWTH_VALUE_MAX_LENGTH}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                />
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
              <View style={styles.recordsHeader}>
                  <Text style={styles.recordsTitle}>Kaydedilen Büyüme</Text>
                </View>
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
                    >{`Henüz bebeğinizin ${activeTab === "boy" ? "boyunu" : activeTab === "kilo" ? "kilosunu" : "baş çevresini"}\nkaydetmediniz`}</Text>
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
        {renderEditDateModal()}
        {renderEditRecordModal()}
        <DeleteConfirmationModal />
        <AppAlertModal
          visible={alertState.visible}
          title={alertState.title}
          message={alertState.message}
          onClose={hideAlert}
          testIDPrefix="growth_tracking"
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

export default MyBabyGrowthTrackingScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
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
    backgroundColor: palette.white,
    borderRadius: scale(22),
    marginHorizontal: HorizontalSpacing.lg,
    borderWidth: 1,
    borderColor: palette.gray50 || "#F2F2F2",
    marginTop: VerticalSpacing.md,
    height: verticalScale(44),
    alignItems: "center",
    overflow: "hidden",
  },
  tabWrapper: {
    flex: 1,
    height: "100%",
  },
  activeGradient: {
    height: "100%",
    width: "100%",
    borderRadius: scale(22),
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveTab: {
    backgroundColor: "transparent",
    height: "100%",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: { fontWeight: "600", fontSize: moderateScale(14) },
  activeTabText: { ...TextStyles.bodyMediumMedium, color: palette.white },
  inactiveTabText: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  scrollView: { flex: 1 },
  scrollViewContent: { flexGrow: 1 },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.sm,
  },
  topSection: { alignItems: "center", marginBottom: VerticalSpacing["xl"] },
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
  inputWrapper: { marginTop: VerticalSpacing.xs },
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
  inputText: { ...TextStyles.bodyMediumRegular, color: palette.gray300 },
  placeholderText: { ...TextStyles.bodyMediumRegular, color: palette.gray300 },
  addButton: { alignSelf: "center", marginTop: VerticalSpacing["2xl"] },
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
  manualButtonText: { ...TextStyles.h5Medium, color: palette.white },
  recordsSection: {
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
  recordsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: VerticalSpacing.md,
  },
  recordsTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginLeft: HorizontalSpacing.md,
  },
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
  recordInfo: { flex: 1, marginLeft: HorizontalSpacing.sm },
  historyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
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
  recordType: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  recordValue: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  recordDate: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  rightActionsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  editAction: {
    backgroundColor: "#6781F5",
    justifyContent: "center",
    alignItems: "center",
    width: scale(72),
    borderRadius: scale(12),
    marginVertical: VerticalSpacing["2xs"],
    marginRight: scale(6),
  },
  editActionText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    marginTop: VerticalSpacing["2xs"],
  },
  deleteAction: {
    backgroundColor: "#FF4444",
    justifyContent: "center",
    alignItems: "center",
    width: scale(72),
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
  saveButton: { marginTop: VerticalSpacing.xs },
  saveButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    borderRadius: scale(100),
    alignItems: "center",
  },
  saveButtonText: { ...TextStyles.h6Medium, color: palette.white },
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

  // Edit Modal Styles
  rnModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.56)",
  },
  rnModalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.lg,
  },
  editModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: HorizontalSpacing.xl,
    width: "100%",
  },
  editModalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
  },
  editInputWrapper: {
    marginBottom: VerticalSpacing.md,
  },
  editModalButtons: {
    flexDirection: "row",
    marginTop: VerticalSpacing.lg,
    gap: Gap.md,
    width: "100%",
  },
  editModalButtonOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#6781F5",
    borderRadius: scale(100),
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  editModalButtonOutlineText: { ...TextStyles.h7Medium, color: "#6781F5" },
  editModalButtonFilled: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  editModalButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  editModalButtonFilledText: { ...TextStyles.h7Medium, color: palette.white },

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
