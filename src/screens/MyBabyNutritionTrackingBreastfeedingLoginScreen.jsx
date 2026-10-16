// screens/MyBabyNutritionTrackingBreastfeedingLoginScreen.js
// FIX 1: confirmDelete → optimistic update (önce UI'dan kaldır, sonra API çağır)
// FIX 2: fetchNutritionRecords → hata durumunda mevcut listeyi sıfırlama
// FIX 3: DatePickerColumn, TimePickerColumn, AmountPickerColumn component dışına taşındı (picker yeniden yükleme sorunu çözüldü)
// FIX 4: Biberon kaydında toLocalISOString kullanıldı (UTC+3 saat farkı giderildi)
// FIX 5: Biberon kaydında gelecek tarihli giriş engellendi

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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useFocusEffect,
  useRoute,
} from "@react-navigation/native";
import Modal from "react-native-modal";
import {
  Swipeable,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Svg, { Path, Circle } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { scale, verticalScale } from "../utils/responsive";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { useAuth } from "../context/AuthContext";
import {
  toLocalISOString,
  validateNotFutureDatetime,
} from "../utils/dateValidation";
import {
  ACTIVE_TIMER_TYPES,
  saveActiveTimer,
  loadActiveTimer,
  clearActiveTimer,
} from "../utils/activeTimerStorage";
import CustomButton from "../components/CustomButton";
import BabySelectorBar from "../components/BabySelectorBar";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import BreastfeedingIcon from "../../assets/icons/HistoryEmzirme.svg";
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";
import BottleIcon from "../../assets/icons/HistoryBiberon.svg";
import BottleIconEmpty from "../../assets/icons/BottleIconEmpty.svg";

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

const SuccessIcon = ({ size = 48, color = "#4CAF50" }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Circle cx="24" cy="24" r="24" fill={`${color}20`} />
    <Circle cx="24" cy="24" r="18" fill={color} />
    <Path
      d="M16 24L22 30L32 18"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ITEM_HEIGHT = verticalScale(50);
const VISIBLE_ITEMS = 3;

// FIX 3: Tüm picker column'ları component dışına taşındı
// Önceki kod: render fonksiyonu içinde tanımlıydı → her render'da unmount/mount oluyordu
// Yeni kod: modül seviyesinde tanımlı → picker açıldığında yeniden yüklenmiyor

const DatePickerColumn = ({
  data,
  selectedValue,
  onValueChange,
  format,
  type,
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
  const getStyle = (sel) =>
    type === "day"
      ? sel
        ? styles.dateDayTextSelected
        : styles.dateDayTextUnselected
      : sel
        ? styles.dateMonthYearTextSelected
        : styles.dateMonthYearTextUnselected;
  return (
    <View
      style={[
        styles.pickerColumn,
        type === "day" && styles.dayColumn,
        type === "month" && styles.monthColumn,
        type === "year" && styles.yearColumn,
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
            <Text style={getStyle(item === selectedValue)}>
              {format ? format(item) : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const TimePickerColumn = ({ data, selectedValue, onValueChange, format }) => {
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
  return (
    <View style={[styles.pickerColumn, styles.timeColumn]}>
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
            <Text
              style={
                item === selectedValue
                  ? styles.timeTextSelected
                  : styles.timeTextUnselected
              }
            >
              {format ? format(item) : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const AmountPickerColumn = ({ data, selectedValue, onValueChange }) => {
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
  return (
    <View style={styles.amountPickerColumn}>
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
            <Text
              style={
                item === selectedValue
                  ? styles.amountTextSelected
                  : styles.amountTextUnselected
              }
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const MyBabyNutritionTrackingBreastfeedingLoginScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    startBreastfeeding,
    endBreastfeeding,
    addBottleFeeding,
    getNutritionTrackingByDate,
    deleteNutritionTracking,
    updateNutritionTracking,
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

  const [activeTab, setActiveTab] = useState("emzirme");

  const [isLeftActive, setIsLeftActive] = useState(false);
  const [isRightActive, setIsRightActive] = useState(false);
  const [leftElapsedTime, setLeftElapsedTime] = useState(0);
  const [rightElapsedTime, setRightElapsedTime] = useState(0);
  const [currentNutritionId, setCurrentNutritionId] = useState(null);
  const [activeSide, setActiveSide] = useState(null);

  const leftIntervalRef = useRef(null);
  const rightIntervalRef = useRef(null);
  const leftStartTimeRef = useRef(null);
  const rightStartTimeRef = useRef(null);
  // Başlat/Durdur aksiyonu tekrar girişe kapalı (çift dokunma / race condition)
  const timerBusyRef = useRef(false);
  const [isTimerBusy, setIsTimerBusy] = useState(false);

  const [bottleAmount, setBottleAmount] = useState(null);
  const [bottleDate, setBottleDate] = useState(null);
  const [bottleTime, setBottleTime] = useState(null);
  const [isBottleAmountModalVisible, setBottleAmountModalVisible] =
    useState(false);
  const [isBottleDatePickerVisible, setBottleDatePickerVisible] =
    useState(false);
  const [isBottleTimePickerVisible, setBottleTimePickerVisible] =
    useState(false);

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const swipeableRefs = useRef({});

  // Custom Alert / Uyarı Modal State'leri
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertModalTitle, setAlertModalTitle] = useState("");
  const [alertModalMessage, setAlertModalMessage] = useState("");
  const [pendingAlert, setPendingAlert] = useState(null);

  const showAlert = (title, message) => {
    setAlertModalTitle(title);
    setAlertModalMessage(message);
    setAlertModalVisible(true);
  };

  // Düzenleme (Edit) State'leri
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editSubView, setEditSubView] = useState("main"); // "main" | "date" | "startTime" | "endTime" | "amount"
  const [editingRecord, setEditingRecord] = useState(null);
  const [editSide, setEditSide] = useState("LEFT");
  const [editDate, setEditDate] = useState(null);
  const [editStartTime, setEditStartTime] = useState(null);
  const [editEndTime, setEditEndTime] = useState(null);
  const [editAmount, setEditAmount] = useState(null);

  // Edit modal içi tasarıma uygun uyarı popup state'leri
  const [editAlertVisible, setEditAlertVisible] = useState(false);
  const [editAlertTitle, setEditAlertTitle] = useState("");
  const [editAlertMessage, setEditAlertMessage] = useState("");

  const showEditAlert = (title, message) => {
    setEditAlertTitle(title);
    setEditAlertMessage(message);
    setEditAlertVisible(true);
  };

  // Edit geçici picker state'leri
  const [editTempDay, setEditTempDay] = useState(new Date().getDate());
  const [editTempMonth, setEditTempMonth] = useState(new Date().getMonth());
  const [editTempYear, setEditTempYear] = useState(new Date().getFullYear());
  const [editTempStartHour, setEditTempStartHour] = useState(
    new Date().getHours(),
  );
  const [editTempStartMinute, setEditTempStartMinute] = useState(
    new Date().getMinutes(),
  );
  const [editTempEndHour, setEditTempEndHour] = useState(new Date().getHours());
  const [editTempEndMinute, setEditTempEndMinute] = useState(
    new Date().getMinutes(),
  );
  const [editTempHundreds, setEditTempHundreds] = useState(0);
  const [editTempTens, setEditTempTens] = useState(0);
  const [editTempOnes, setEditTempOnes] = useState(0);

  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());
  const [tempHundreds, setTempHundreds] = useState(0);
  const [tempTens, setTempTens] = useState(0);
  const [tempOnes, setTempOnes] = useState(0);

  const [nutritionRecords, setNutritionRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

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

  // Sayaç UI state'ini ve interval'leri sıfırlar (kalıcı kayda dokunmaz)
  const resetTimerState = () => {
    if (leftIntervalRef.current) clearInterval(leftIntervalRef.current);
    if (rightIntervalRef.current) clearInterval(rightIntervalRef.current);
    leftIntervalRef.current = null;
    rightIntervalRef.current = null;
    setIsLeftActive(false);
    setIsRightActive(false);
    setLeftElapsedTime(0);
    setRightElapsedTime(0);
    setCurrentNutritionId(null);
    setActiveSide(null);
  };

  const startSideTimer = (side, startTimeMs) => {
    if (side === "LEFT") {
      setIsLeftActive(true);
      leftStartTimeRef.current = startTimeMs;
      setLeftElapsedTime(Math.max(0, Date.now() - startTimeMs));
      leftIntervalRef.current = setInterval(() => {
        setLeftElapsedTime(Date.now() - startTimeMs);
      }, 1000);
    } else {
      setIsRightActive(true);
      rightStartTimeRef.current = startTimeMs;
      setRightElapsedTime(Math.max(0, Date.now() - startTimeMs));
      rightIntervalRef.current = setInterval(() => {
        setRightElapsedTime(Date.now() - startTimeMs);
      }, 1000);
    }
  };

  // Aksiyonun kendisi guard'lı: state güncellemesi beklenmeden gelen ikinci
  // dokunuş (start veya stop) yok sayılır → tek sayaç, tek kayıt.
  const runTimerAction = async (action) => {
    if (timerBusyRef.current) return;
    timerBusyRef.current = true;
    setIsTimerBusy(true);
    try {
      await action();
    } finally {
      timerBusyRef.current = false;
      setIsTimerBusy(false);
    }
  };

  const startSide = async (side) => {
    const sideLabel = side === "LEFT" ? "Sol" : "Sağ";
    const startTime = toLocalISOString(new Date());
    const result = await startBreastfeeding(babyId, startTime, side);

    // FIX 12a: result.data ve result.data.id null guard
    if (result.success && result.data && result.data.id) {
      setCurrentNutritionId(result.data.id);
      setActiveSide(side);
      startSideTimer(side, Date.now());
      // Sayaç, başlatıldığı bebeğe bağlı saklanır
      await saveActiveTimer(ACTIVE_TIMER_TYPES.NUTRITION, babyId, {
        id: result.data.id.toString(),
        startedAt: startTime,
        side,
      });
    } else {
      console.error(`❌ ${sideLabel} emzirme başlatılamadı:`, result.error);
      showAlert(
        "İşlem Başarısız",
        result?.error ||
          `${sideLabel} emzirme başlatılırken bir hata oluştu.`,
      );
    }
  };

  const stopSide = async (side) => {
    const sideLabel = side === "LEFT" ? "Sol" : "Sağ";
    const intervalRef = side === "LEFT" ? leftIntervalRef : rightIntervalRef;

    if (!currentNutritionId) {
      console.warn("⚠️ currentNutritionId yok, timer sıfırlanıyor");
      clearInterval(intervalRef.current);
      resetTimerState();
      await clearActiveTimer(ACTIVE_TIMER_TYPES.NUTRITION, babyId);
      showAlert(
        "Uyarı",
        "Aktif emzirme kaydı bulunamadı. Sayaç sıfırlandı.",
      );
      return;
    }

    const nutritionIdToSend = isNaN(Number(currentNutritionId))
      ? currentNutritionId
      : Number(currentNutritionId);

    const endTime = toLocalISOString(new Date());
    const result = await endBreastfeeding(nutritionIdToSend, endTime);

    if (result.success) {
      resetTimerState();
      await clearActiveTimer(ACTIVE_TIMER_TYPES.NUTRITION, babyId);

      if (result.data) {
        setNutritionRecords((prev) => {
          const exists = prev.some((r) => r.id === result.data.id);
          if (exists) return prev;
          return [...prev, result.data];
        });
      }
      await fetchNutritionRecords();
    } else {
      console.error(`❌ ${sideLabel} emzirme durdurulamadı:`, result.error);
      showAlert(
        "İşlem Başarısız",
        result?.error ||
          `${sideLabel} emzirme durdurulurken bir hata oluştu.`,
      );
    }
  };

  const handleSidePress = (side) =>
    runTimerAction(async () => {
      if (!babyId) return;
      const isThisSideActive = side === "LEFT" ? isLeftActive : isRightActive;
      const isOtherSideActive = side === "LEFT" ? isRightActive : isLeftActive;
      if (isOtherSideActive) return;

      if (!isThisSideActive) {
        await startSide(side);
      } else {
        await stopSide(side);
      }
    });

  const handleLeftPress = () => handleSidePress("LEFT");
  const handleRightPress = () => handleSidePress("RIGHT");

  // FIX 4 & FIX 5: toLocalISOString + gelecek tarih engeli
  const handleBottleEntry = async () => {
    const amount = Number(bottleAmount);
    if (!amount || amount <= 0) {
      showAlert(
        "Geçersiz Miktar",
        "Lütfen geçerli bir beslenme miktarı girin (en az 5 ml).",
      );
      return;
    }
    if (amount > 500) {
      showAlert(
        "Geçersiz Miktar",
        "Tek seferde girilebilecek maksimum beslenme miktarı 500 ml'dir.",
      );
      return;
    }
    if (!bottleDate || !bottleTime) {
      showAlert("Eksik Bilgi", "Lütfen beslenme tarih ve saatini seçin.");
      return;
    }
    if (!babyId) {
      showAlert("Hata", "Bebek bilgisi bulunamadı.");
      return;
    }

    const dateTime = new Date(
      bottleDate.year,
      bottleDate.month,
      bottleDate.day,
      bottleTime.hour,
      bottleTime.minute,
    );

    // FIX 5: gelecek tarih/saat engeli (bez/sağlık modülleriyle tutarlı)
    const futureError = validateNotFutureDatetime(dateTime);
    if (futureError) {
      showAlert("Geçersiz Tarih", futureError);
      return;
    }

    // FIX 4: toLocalISOString → UTC yerine lokal saat gönder (3 saatlik fark düzeltildi)
    const startedAt = toLocalISOString(dateTime);
    const result = await addBottleFeeding(babyId, startedAt, bottleAmount);

    if (result.success) {
      setBottleAmount(null);
      setBottleDate(null);
      setBottleTime(null);
      await fetchNutritionRecords();
    } else {
      showAlert(
        "Kayıt Başarısız",
        result?.error || "Biberon kaydı eklenirken bir hata oluştu.",
      );
    }
  };

  // FIX 2: hata durumunda mevcut listeyi silme + customDate parametresi desteği
  const fetchNutritionRecords = async (customDate = null) => {
    if (!babyId) return;

    setLoading(true);
    const d = customDate instanceof Date ? customDate : selectedDate;
    const localDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    const result = await getNutritionTrackingByDate(babyId, localDateStr);

    if (result.success) {
      let records = [];
      if (Array.isArray(result.records) && result.records.length > 0) {
        if (result.records[0]?.data && Array.isArray(result.records[0].data)) {
          records = result.records[0].data;
        } else {
          records = result.records;
        }
      }
      if (records.length === 0) {
        const utcDateStr = d.toISOString().split("T")[0];
        if (utcDateStr !== localDateStr) {
          const utcResult = await getNutritionTrackingByDate(
            babyId,
            utcDateStr,
          );
          if (utcResult.success) {
            if (
              Array.isArray(utcResult.records) &&
              utcResult.records.length > 0
            ) {
              if (
                utcResult.records[0]?.data &&
                Array.isArray(utcResult.records[0].data)
              ) {
                records = utcResult.records[0].data;
              } else {
                records = utcResult.records;
              }
            }
          }
        }
      }

      setNutritionRecords(records);
    }
    // FIX 2: hata durumunda mevcut listeye dokunma

    setLoading(false);
  };

  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  // FIX 1: optimistic delete
  const confirmDelete = async () => {
    if (!recordToDelete) return;

    const recordId = recordToDelete.id;
    setDeleteModalVisible(false);
    setRecordToDelete(null);
    setNutritionRecords((prev) => prev.filter((r) => r.id !== recordId));

    const result = await deleteNutritionTracking(recordId);

    if (result.success) {
      fetchNutritionRecords();
    } else {
      fetchNutritionRecords();
    }
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const handleEditPress = (record) => {
    setEditingRecord(record);
    const startDt = new Date(record.startedAt);
    const d = {
      day: startDt.getDate(),
      month: startDt.getMonth(),
      year: startDt.getFullYear(),
    };
    const st = {
      hour: startDt.getHours(),
      minute: startDt.getMinutes(),
    };
    setEditDate(d);
    setEditStartTime(st);
    setEditTempDay(d.day);
    setEditTempMonth(d.month);
    setEditTempYear(d.year);
    setEditTempStartHour(st.hour);
    setEditTempStartMinute(st.minute);

    if (record.type === "BREAST") {
      setEditSide(record.breastSide || "LEFT");
      if (record.endedAt) {
        const endDt = new Date(record.endedAt);
        const et = {
          hour: endDt.getHours(),
          minute: endDt.getMinutes(),
        };
        setEditEndTime(et);
        setEditTempEndHour(et.hour);
        setEditTempEndMinute(et.minute);
      } else {
        setEditEndTime(st);
        setEditTempEndHour(st.hour);
        setEditTempEndMinute(st.minute);
      }
    } else {
      const amt = record.amountMl || 0;
      setEditAmount(amt);
      setEditTempHundreds(Math.floor(amt / 100) % 10);
      setEditTempTens(Math.floor((amt % 100) / 10));
      setEditTempOnes(amt % 10);
    }

    setEditSubView("main");
    setEditModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const cancelEdit = () => {
    setEditSubView("main");
    setEditModalVisible(false);
    setEditingRecord(null);
  };

  const handleSaveEdit = async () => {
    if (!editingRecord || !editDate || !editStartTime) return;

    const oldRecordId = editingRecord.id;
    const originalRecord = { ...editingRecord };
    const targetDate = new Date(editDate.year, editDate.month, editDate.day);
    setSelectedDate(targetDate);

    if (editingRecord.type === "BREAST") {
      if (!editEndTime) {
        showEditAlert("Eksik Bilgi", "Lütfen bitiş saatini seçin.");
        return;
      }
      const startDateTime = new Date(
        editDate.year,
        editDate.month,
        editDate.day,
        editStartTime.hour,
        editStartTime.minute,
      );
      const endDateTime = new Date(
        editDate.year,
        editDate.month,
        editDate.day,
        editEndTime.hour,
        editEndTime.minute,
      );

      const startFutureError = validateNotFutureDatetime(startDateTime);
      if (startFutureError) {
        showEditAlert("Geçersiz Tarih", startFutureError);
        return;
      }

      const futureError = validateNotFutureDatetime(endDateTime);
      if (futureError) {
        showEditAlert("Geçersiz Tarih", futureError);
        return;
      }

      if (endDateTime <= startDateTime) {
        showEditAlert(
          "Geçersiz Saat",
          "Bitiş saati başlangıç saatinden sonra olmalıdır.",
        );
        return;
      }

      const startedAtIso = toLocalISOString(startDateTime);
      const endedAtIso = toLocalISOString(endDateTime);

      const payload = {
        babyId: Number(babyId || editingRecord.babyId),
        type: "BREAST",
        breastSide: editSide,
        side: editSide,
        startedAt: startedAtIso,
        endedAt: endedAtIso,
      };

      setEditModalVisible(false);
      setEditingRecord(null);

      // Eski kaydı yerel listeden String karşılaştırmasıyla derhal temizle
      setNutritionRecords((prev) =>
        prev.filter((r) => String(r.id) !== String(oldRecordId)),
      );

      const result = await updateNutritionTracking(oldRecordId, payload, originalRecord);
      if (result.success) {
        await fetchNutritionRecords(targetDate);
        showAlert("Başarılı", "Beslenme kaydı güncellendi.");
      } else {
        await fetchNutritionRecords(targetDate);
        showAlert("Hata", result.error || "Kayıt güncellenemedi.");
      }
    } else {
      // BOTTLE
      if (!editAmount || editAmount <= 0) {
        showEditAlert("Eksik Bilgi", "Lütfen beslenme miktarını girin.");
        return;
      }
      const dateTime = new Date(
        editDate.year,
        editDate.month,
        editDate.day,
        editStartTime.hour,
        editStartTime.minute,
      );

      const futureError = validateNotFutureDatetime(dateTime);
      if (futureError) {
        showEditAlert("Geçersiz Tarih", futureError);
        return;
      }

      const startedAtIso = toLocalISOString(dateTime);
      const payload = {
        babyId: Number(babyId || editingRecord.babyId),
        type: "BOTTLE",
        startedAt: startedAtIso,
        amountMl: Number(editAmount),
      };

      setEditModalVisible(false);
      setEditingRecord(null);

      // Eski kaydı yerel listeden String karşılaştırmasıyla derhal temizle
      setNutritionRecords((prev) =>
        prev.filter((r) => String(r.id) !== String(oldRecordId)),
      );

      const result = await updateNutritionTracking(oldRecordId, payload, originalRecord);
      if (result.success) {
        await fetchNutritionRecords(targetDate);
        showAlert("Başarılı", "Beslenme kaydı güncellendi.");
      } else {
        await fetchNutritionRecords(targetDate);
        showAlert("Hata", result.error || "Kayıt güncellenemedi.");
      }
    }
  };

  // ====================================
  // HESAPLAMALAR
  // ====================================

  const calculateTotalFeeding = () => {
    const totalMs = nutritionRecords.reduce((acc, record) => {
      // Aktif devam eden kaydı toplam süreye ekleme
      if ((isLeftActive || isRightActive) && String(record.id) === String(currentNutritionId)) {
        return acc;
      }

      if (record.type === "BREAST" && record.startedAt && record.endedAt) {
        const start = new Date(record.startedAt);
        const end = new Date(record.endedAt);
        return acc + (end - start);
      }
      return acc;
    }, 0);

    const activeMs =
      (isLeftActive ? leftElapsedTime : 0) +
      (isRightActive ? rightElapsedTime : 0);
    const total = totalMs + activeMs;

    return {
      hours: Math.floor(total / 3600000),
      minutes: Math.floor((total % 3600000) / 60000),
    };
  };

  const totalFeeding = calculateTotalFeeding();

  // ====================================
  // EFFECTS
  // ====================================

  useEffect(() => {
    if (babyId) fetchNutritionRecords();
  }, [babyId, selectedDate]);

  // Sayaç state'i bebeğe aittir: bebek değişince önceki bebeğin sayacı bu ekranda
  // kalmaz; yalnızca bu bebeğe ait kayıtlı sayaç (varsa) geri yüklenir.
  useEffect(() => {
    let cancelled = false;

    resetTimerState();

    const restoreTimer = async () => {
      if (!babyId) return;
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        await clearActiveTimer(ACTIVE_TIMER_TYPES.NUTRITION, babyId);
        return;
      }

      const saved = await loadActiveTimer(ACTIVE_TIMER_TYPES.NUTRITION, babyId);
      if (cancelled || !saved?.id || !saved?.startedAt || !saved?.side) return;

      setCurrentNutritionId(String(saved.id));
      setActiveSide(saved.side);
      startSideTimer(saved.side, new Date(saved.startedAt).getTime());
    };

    restoreTimer();

    return () => {
      cancelled = true;
      if (leftIntervalRef.current) clearInterval(leftIntervalRef.current);
      if (rightIntervalRef.current) clearInterval(rightIntervalRef.current);
    };
  }, [babyId]);

  useFocusEffect(
    React.useCallback(() => {
      if (babyId) fetchNutritionRecords();
    }, [babyId]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const formatTimerTime = (ms) => {
    if (!ms || isNaN(ms) || ms <= 0) return "00:00:00";
    const totalSeconds = Math.floor(ms / 1000);
    return `${String(Math.floor(totalSeconds / 3600)).padStart(2, "0")}:${String(
      Math.floor((totalSeconds % 3600) / 60),
    ).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
  };

  const formatDate = (date) =>
    date ? `${date.day} ${months[date.month]}, ${date.year}` : "";

  const formatTimeDisplay = (time) =>
    time
      ? `${time.hour.toString().padStart(2, "0")}:${time.minute.toString().padStart(2, "0")}`
      : "";

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const openBottleDatePicker = () => {
    const c = bottleDate || {
      day: new Date().getDate(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
    setTempDay(c.day);
    setTempMonth(c.month);
    setTempYear(c.year);
    setBottleDatePickerVisible(true);
  };

  const openBottleTimePicker = () => {
    const c = bottleTime || {
      hour: new Date().getHours(),
      minute: new Date().getMinutes(),
    };
    setTempHour(c.hour);
    setTempMinute(c.minute);
    setBottleTimePickerVisible(true);
  };

  const handleConfirmBottleDate = () => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const chosenDate = new Date(tempYear, tempMonth, tempDay);
    if (chosenDate > today) {
      setPendingAlert({
        title: "Geçersiz Tarih",
        message: "Gelecek tarihli kayıt eklenemez.",
      });
      setBottleDatePickerVisible(false);
      return;
    }
    setBottleDate({ day: tempDay, month: tempMonth, year: tempYear });
    setBottleDatePickerVisible(false);
  };

  const handleConfirmBottleTime = () => {
    if (bottleDate) {
      const chosenDateTime = new Date(
        bottleDate.year,
        bottleDate.month,
        bottleDate.day,
        tempHour,
        tempMinute,
      );
      if (chosenDateTime.getTime() > Date.now()) {
        setPendingAlert({
          title: "Geçersiz Saat",
          message: "Gelecek saatli kayıt eklenemez.",
        });
        setBottleTimePickerVisible(false);
        return;
      }
    }
    setBottleTime({ hour: tempHour, minute: tempMinute });
    setBottleTimePickerVisible(false);
  };

  const generateArray = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const days = generateArray(1, new Date(tempYear, tempMonth + 1, 0).getDate());
  const years = generateArray(
    new Date().getFullYear() - 2,
    new Date().getFullYear() + 2,
  );
  const hoursArr = generateArray(0, 23);
  const minutesArr = generateArray(0, 59);
  const digitsArr = generateArray(0, 9);

  const isBottleFormValid = bottleAmount && bottleDate && bottleTime && babyId;

  // ====================================
  // RENDER FUNCTIONS
  // ====================================

  const renderRightActions = (record, index) => (
    <View style={styles.rightActionsContainer}>
      <TouchableOpacity
        testID={`nutrition_tracking_edit_button_${index}`}
        accessibilityLabel={`nutrition_tracking_edit_button_${index}`}
        style={styles.editAction}
        onPress={() => handleEditPress(record)}
        activeOpacity={0.8}
      >
        <EditIcon size={scale(22)} color={palette.white} />
        <Text style={styles.editActionText}>Düzenle</Text>
      </TouchableOpacity>
      <TouchableOpacity
        testID={`nutrition_tracking_delete_button_${index}`}
        accessibilityLabel={`nutrition_tracking_delete_button_${index}`}
        style={styles.deleteAction}
        onPress={() => handleDeletePress(record)}
        activeOpacity={0.8}
      >
        <DeleteIcon size={scale(22)} color={palette.white} />
        <Text style={styles.deleteActionText}>Sil</Text>
      </TouchableOpacity>
    </View>
  );

  const formatDuration = (start, end) => {
    const totalSeconds = Math.max(0, Math.floor((new Date(end) - new Date(start)) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return `${seconds} Saniye`;
    if (seconds === 0) return `${minutes} Dakika`;
    return `${minutes} Dk ${seconds} Sn`;
  };

  const renderHistory = () => {
    if (loading) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Yükleniyor...</Text>
        </View>
      );
    }

    if (nutritionRecords.length === 0) {
      return (
        <View style={styles.emptyState}>
          <BreastfeedingIconEmpty width={scale(44)} height={scale(44)} />
          <Text
            testID="nutrition_tracking_empty_text"
            accessibilityLabel="nutrition_tracking_empty_text"
            style={styles.emptyStateText}
          >
            Bugün bebeğinizin beslenmesini kaydetmediniz
          </Text>
        </View>
      );
    }

    return nutritionRecords
      .filter(record => !((isLeftActive || isRightActive) && String(record.id) === String(currentNutritionId)))
      .slice()
      .reverse()
      .map((record, index) => (
        <Swipeable
          key={record.id || index}
          ref={(ref) => (swipeableRefs.current[record.id] = ref)}
          renderRightActions={() => renderRightActions(record, index)}
          rightThreshold={40}
          overshootRight={false}
        >
          <View
            testID={`nutrition_tracking_history_item_${index}`}
            accessibilityLabel={`nutrition_tracking_history_item_${index}`}
            style={styles.historyItem}
          >
            {record.type === "BREAST" ? (
              <BreastfeedingIcon width={scale(44)} height={scale(44)} />
            ) : (
              <BottleIcon width={scale(44)} height={scale(44)} />
            )}
            <View style={styles.historyItemContent}>
              <View style={styles.historyTitleRow}>
                <Text style={styles.historyItemTitle}>
                  {record.type === "BREAST"
                    ? record.breastSide === "LEFT"
                      ? "Sol"
                      : "Sağ"
                    : "Biberon"}
                </Text>
                {currentBaby?.name && (
                  <View style={styles.recordBabyTag}>
                    <Text style={styles.recordBabyTagText}>{currentBaby.name}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.historyItemTime}>
                {record.type === "BREAST"
                  ? record.endedAt
                    ? `${new Date(record.startedAt).getHours().toString().padStart(2, "0")}:${new Date(record.startedAt).getMinutes().toString().padStart(2, "0")} - ${new Date(record.endedAt).getHours().toString().padStart(2, "0")}:${new Date(record.endedAt).getMinutes().toString().padStart(2, "0")}`
                    : `${new Date(record.startedAt).getHours().toString().padStart(2, "0")}:${new Date(record.startedAt).getMinutes().toString().padStart(2, "0")} - Devam ediyor`
                  : `${new Date(record.startedAt).getHours().toString().padStart(2, "0")}:${new Date(record.startedAt).getMinutes().toString().padStart(2, "0")}`}
              </Text>
            </View>
            <Text style={styles.historyItemDuration}>
              {record.type === "BREAST"
                ? formatDuration(record.startedAt, record.endedAt)
                : `${record.amountMl || 0} ml`}
            </Text>
          </View>
        </Swipeable>
      ));
  };

  const SelectorButton = ({
    icon,
    placeholder,
    value,
    onPress,
    style,
    testID,
  }) => (
    <TouchableOpacity
      testID={testID}
      accessibilityLabel={testID}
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
              <Text
                testID="nutrition_tracking_title"
                accessibilityLabel="nutrition_tracking_title"
                style={styles.headerTitle}
              >
                Beslenme Takibi
              </Text>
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
          testIDPrefix="nutrition_tracking_baby"
        />

        <View style={styles.tabContainer}>
          <TouchableOpacity
            testID="nutrition_tracking_tab_breastfeeding"
            accessibilityLabel="nutrition_tracking_tab_breastfeeding"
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
            testID="nutrition_tracking_tab_bottle"
            accessibilityLabel="nutrition_tracking_tab_bottle"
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
          contentContainerStyle={styles.scrollViewContent}
          bounces={false}
        >
          <View style={styles.content}>
            {activeTab === "emzirme" ? (
              <>
                <View style={styles.topSection}>
                  <Text style={styles.totalLabel}>Toplam Emzirme Süresi</Text>
                  <Text
                    testID="nutrition_tracking_total_feeding_value"
                    accessibilityLabel="nutrition_tracking_total_feeding_value"
                    style={styles.totalValue}
                  >
                    {String(totalFeeding.hours).padStart(2, "0")}:
                    {String(totalFeeding.minutes).padStart(2, "0")}
                  </Text>
                </View>
                <View style={styles.timerSection}>
                  <View style={{ alignItems: "center" }}>
                    <TouchableOpacity
                      testID="nutrition_tracking_left_breast_button"
                      accessibilityLabel="nutrition_tracking_left_breast_button"
                      onPress={handleLeftPress}
                      activeOpacity={0.9}
                      style={[
                        styles.breastButton,
                        isLeftActive && styles.activeBreastButton,
                      ]}
                      disabled={isRightActive || isTimerBusy}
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
                      testID="nutrition_tracking_left_timer_value"
                      accessibilityLabel="nutrition_tracking_left_timer_value"
                      style={[
                        styles.timerValue,
                        { marginTop: VerticalSpacing.xs },
                      ]}
                    >
                      {formatTimerTime(leftElapsedTime)}
                    </Text>
                  </View>
                  <View style={{ alignItems: "center" }}>
                    <TouchableOpacity
                      testID="nutrition_tracking_right_breast_button"
                      accessibilityLabel="nutrition_tracking_right_breast_button"
                      onPress={handleRightPress}
                      activeOpacity={0.9}
                      style={[
                        styles.breastButton,
                        isRightActive && styles.activeBreastButton,
                      ]}
                      disabled={isLeftActive || isTimerBusy}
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
                      testID="nutrition_tracking_right_timer_value"
                      accessibilityLabel="nutrition_tracking_right_timer_value"
                      style={[
                        styles.timerValue,
                        { marginTop: VerticalSpacing.xs },
                      ]}
                    >
                      {formatTimerTime(rightElapsedTime)}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  testID="nutrition_tracking_manual_entry_button"
                  accessibilityLabel="nutrition_tracking_manual_entry_button"
                  onPress={() =>
                    navigation.navigate("MyBabyNutritionTrackingManualEntry", {
                      babyId,
                    })
                  }
                  disabled={isLeftActive || isRightActive}
                  style={{ alignSelf: "center" }}
                >
                  <LinearGradient
                    colors={
                      isLeftActive || isRightActive
                        ? ["#A3B2F5", "#A3C9F5"]
                        : palette.gradients.gradient1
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
              <View style={styles.bottleContent}>
                <BottleIconEmpty width={scale(89)} height={scale(89)} />
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Beslenme Miktarı</Text>
                  <TouchableOpacity
                    testID="nutrition_tracking_bottle_amount_input"
                    accessibilityLabel="nutrition_tracking_bottle_amount_input"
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
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Beslenme Zamanı</Text>
                  <View style={styles.selectorRow}>
                    <SelectorButton
                      testID="nutrition_tracking_bottle_date_button"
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
                      testID="nutrition_tracking_bottle_time_button"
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
                <TouchableOpacity
                  testID="nutrition_tracking_bottle_save_button"
                  accessibilityLabel="nutrition_tracking_bottle_save_button"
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
          <View style={styles.historySection}>
            <View style={styles.historyHeaderRow}>
              <Text style={styles.historyTitle}>Beslenme Geçmişi</Text>
              {currentBaby?.name && (
                <View style={styles.babyBadge}>
                  <Text style={styles.babyBadgeText}>{currentBaby.name}</Text>
                </View>
              )}
            </View>
            {renderHistory()}
          </View>
        </ScrollView>

        {/* FIX 3: Artık dışarıda tanımlı DatePickerColumn kullanılıyor */}
        <Modal
          isVisible={isBottleDatePickerVisible}
          statusBarTranslucent
          onBackdropPress={() => setBottleDatePickerVisible(false)}
          onBackButtonPress={() => setBottleDatePickerVisible(false)}
          onModalHide={() => {
            if (pendingAlert) {
              const alertToTrigger = pendingAlert;
              setPendingAlert(null);
              setTimeout(() => {
                showAlert(alertToTrigger.title, alertToTrigger.message);
              }, 100);
            }
          }}
          style={styles.modal}
          backdropOpacity={0.56}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text
              testID="nutrition_tracking_date_picker_title"
              accessibilityLabel="nutrition_tracking_date_picker_title"
              style={styles.modalTitle}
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
                  type="day"
                />
                <DatePickerColumn
                  data={generateArray(0, 11)}
                  selectedValue={tempMonth}
                  onValueChange={setTempMonth}
                  format={(v) => months[v]}
                  type="month"
                />
                <DatePickerColumn
                  data={years}
                  selectedValue={tempYear}
                  onValueChange={setTempYear}
                  format={(v) => v.toString()}
                  type="year"
                />
              </View>
            </View>
            <CustomButton
              testID="nutrition_tracking_date_picker_save_button"
              accessibilityLabel="nutrition_tracking_date_picker_save_button"
              title="Kaydet"
              variant="active"
              onPress={handleConfirmBottleDate}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>

        <Modal
          isVisible={isBottleTimePickerVisible}
          statusBarTranslucent
          onBackdropPress={() => setBottleTimePickerVisible(false)}
          onBackButtonPress={() => setBottleTimePickerVisible(false)}
          onModalHide={() => {
            if (pendingAlert) {
              const alertToTrigger = pendingAlert;
              setPendingAlert(null);
              setTimeout(() => {
                showAlert(alertToTrigger.title, alertToTrigger.message);
              }, 100);
            }
          }}
          style={styles.modal}
          backdropOpacity={0.56}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text
              testID="nutrition_tracking_time_picker_title"
              accessibilityLabel="nutrition_tracking_time_picker_title"
              style={styles.modalTitle}
            >
              Saat Seç
            </Text>
            <View style={styles.pickerContainer}>
              <View style={styles.pickerSelector} />
              <View style={styles.timePickersRow}>
                <TimePickerColumn
                  data={hoursArr}
                  selectedValue={tempHour}
                  onValueChange={setTempHour}
                  format={(v) => v.toString().padStart(2, "0")}
                />
                <Text style={styles.timeSeparator}>:</Text>
                <TimePickerColumn
                  data={minutesArr}
                  selectedValue={tempMinute}
                  onValueChange={setTempMinute}
                  format={(v) => v.toString().padStart(2, "0")}
                />
              </View>
            </View>
            <CustomButton
              testID="nutrition_tracking_time_picker_save_button"
              accessibilityLabel="nutrition_tracking_time_picker_save_button"
              title="Kaydet"
              variant="active"
              onPress={handleConfirmBottleTime}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>

        <Modal
          isVisible={isBottleAmountModalVisible}
          statusBarTranslucent
          onBackdropPress={() => setBottleAmountModalVisible(false)}
          onBackButtonPress={() => setBottleAmountModalVisible(false)}
          style={styles.modal}
          backdropOpacity={0.56}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text
              testID="nutrition_tracking_amount_picker_title"
              accessibilityLabel="nutrition_tracking_amount_picker_title"
              style={styles.modalTitle}
            >
              Beslenme Miktarı
            </Text>
            <View style={styles.pickerContainer}>
              <View style={styles.amountPickerSelector} />
              <View style={styles.amountPickerRow}>
                <AmountPickerColumn
                  data={digitsArr}
                  selectedValue={tempHundreds}
                  onValueChange={setTempHundreds}
                />
                <AmountPickerColumn
                  data={digitsArr}
                  selectedValue={tempTens}
                  onValueChange={setTempTens}
                />
                <AmountPickerColumn
                  data={digitsArr}
                  selectedValue={tempOnes}
                  onValueChange={setTempOnes}
                />
                <View style={styles.mlContainer}>
                  <Text style={styles.mlText}>ml</Text>
                </View>
              </View>
            </View>
            <CustomButton
              testID="nutrition_tracking_amount_picker_save_button"
              title="Kaydet"
              variant="active"
              onPress={() => {
                setBottleAmount(tempHundreds * 100 + tempTens * 10 + tempOnes);
                setBottleAmountModalVisible(false);
              }}
              style={styles.saveButton}
              textStyle={styles.saveButtonText}
            />
          </View>
        </Modal>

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
              testID="nutrition_tracking_delete_confirm_title"
              accessibilityLabel="nutrition_tracking_delete_confirm_title"
              style={styles.deleteModalTitle}
            >
              Silmek istediğine emin misin?
            </Text>
            <Text style={styles.deleteModalSubtitle}>
              Bu işlem geri alınmaz!
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                testID="nutrition_tracking_delete_confirm_button"
                accessibilityLabel="nutrition_tracking_delete_confirm_button"
                style={styles.deleteModalButtonOutline}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="nutrition_tracking_delete_cancel_button"
                accessibilityLabel="nutrition_tracking_delete_cancel_button"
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
            {alertModalTitle === "Başarılı" ? (
              <SuccessIcon size={scale(48)} />
            ) : (
              <WarningIcon size={scale(48)} />
            )}
            <Text
              testID="nutrition_tracking_alert_title"
              accessibilityLabel="nutrition_tracking_alert_title"
              style={styles.deleteModalTitle}
            >
              {alertModalTitle}
            </Text>
            <Text style={styles.deleteModalSubtitle}>
              {alertModalMessage}
            </Text>
            <View style={{ width: "100%", marginTop: VerticalSpacing.md }}>
              <TouchableOpacity
                testID="nutrition_tracking_alert_confirm_button"
                accessibilityLabel="nutrition_tracking_alert_confirm_button"
                style={{ width: "100%", height: verticalScale(44) }}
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

        {/* ==================================== */}
        {/* BESLENME DÜZENLEME MODALI            */}
        {/* ==================================== */}
        <Modal
          isVisible={isEditModalVisible}
          statusBarTranslucent
          onBackdropPress={cancelEdit}
          onBackButtonPress={cancelEdit}
          onModalHide={() => {
            if (pendingAlert) {
              const alertToTrigger = pendingAlert;
              setPendingAlert(null);
              setTimeout(() => {
                showAlert(alertToTrigger.title, alertToTrigger.message);
              }, 100);
            }
          }}
          style={styles.modal}
          backdropOpacity={0.56}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={styles.modalContent}>
            {editSubView === "main" && (
              <>
                <View style={styles.modalHandle} />
                <Text
                  testID="nutrition_tracking_edit_modal_title"
                  accessibilityLabel="nutrition_tracking_edit_modal_title"
                  style={styles.modalTitle}
                >
                  {editingRecord?.type === "BREAST"
                    ? "Emzirme Kaydını Düzenle"
                    : "Biberon Kaydını Düzenle"}
                </Text>

                {editingRecord?.type === "BREAST" ? (
                  <>
                    {/* Taraf Seçimi (Sol / Sağ) */}
                    <View style={styles.inputSection}>
                      <Text style={styles.inputLabel}>Taraf</Text>
                      <View style={styles.editSideButtonsRow}>
                        <TouchableOpacity
                          testID="nutrition_tracking_edit_side_left"
                          accessibilityLabel="nutrition_tracking_edit_side_left"
                          style={[
                            styles.editSideButton,
                            editSide === "LEFT" && styles.editSideButtonActive,
                          ]}
                          onPress={() => setEditSide("LEFT")}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.editSideButtonText,
                              editSide === "LEFT" && styles.editSideButtonTextActive,
                            ]}
                          >
                            Sol
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          testID="nutrition_tracking_edit_side_right"
                          accessibilityLabel="nutrition_tracking_edit_side_right"
                          style={[
                            styles.editSideButton,
                            editSide === "RIGHT" && styles.editSideButtonActive,
                          ]}
                          onPress={() => setEditSide("RIGHT")}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.editSideButtonText,
                              editSide === "RIGHT" && styles.editSideButtonTextActive,
                            ]}
                          >
                            Sağ
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Tarih Seçimi */}
                    <View style={styles.inputSection}>
                      <Text style={styles.inputLabel}>Tarih</Text>
                      <SelectorButton
                        testID="nutrition_tracking_edit_date_button"
                        icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                        placeholder="Tarih Seçin"
                        value={formatDate(editDate)}
                        onPress={() => {
                          if (editDate) {
                            setEditTempDay(editDate.day);
                            setEditTempMonth(editDate.month);
                            setEditTempYear(editDate.year);
                          }
                          setEditSubView("date");
                        }}
                      />
                    </View>

                    {/* Başlangıç ve Bitiş Saati */}
                    <View style={styles.inputSection}>
                      <Text style={styles.inputLabel}>Beslenme Saati</Text>
                      <View style={styles.selectorRow}>
                        <SelectorButton
                          testID="nutrition_tracking_edit_start_time_button"
                          icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                          placeholder="Başlangıç"
                          value={formatTimeDisplay(editStartTime)}
                          onPress={() => {
                            if (editStartTime) {
                              setEditTempStartHour(editStartTime.hour);
                              setEditTempStartMinute(editStartTime.minute);
                            }
                            setEditSubView("startTime");
                          }}
                          style={styles.halfSelector}
                        />
                        <SelectorButton
                          testID="nutrition_tracking_edit_end_time_button"
                          icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                          placeholder="Bitiş"
                          value={formatTimeDisplay(editEndTime)}
                          onPress={() => {
                            if (editEndTime) {
                              setEditTempEndHour(editEndTime.hour);
                              setEditTempEndMinute(editEndTime.minute);
                            }
                            setEditSubView("endTime");
                          }}
                          style={styles.halfSelector}
                        />
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    {/* Biberon Miktarı */}
                    <View style={styles.inputSection}>
                      <Text style={styles.inputLabel}>Beslenme Miktarı</Text>
                      <TouchableOpacity
                        testID="nutrition_tracking_edit_bottle_amount_input"
                        accessibilityLabel="nutrition_tracking_edit_bottle_amount_input"
                        style={styles.amountInput}
                        onPress={() => {
                          if (editAmount) {
                            setEditTempHundreds(Math.floor(editAmount / 100) % 10);
                            setEditTempTens(Math.floor((editAmount % 100) / 10));
                            setEditTempOnes(editAmount % 10);
                          }
                          setEditSubView("amount");
                        }}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.amountInputText,
                            editAmount && styles.amountInputTextFilled,
                          ]}
                        >
                          {editAmount ? `${editAmount} ml` : "Miktarı Girin"}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Tarih ve Saat */}
                    <View style={styles.inputSection}>
                      <Text style={styles.inputLabel}>Beslenme Zamanı</Text>
                      <View style={styles.selectorRow}>
                        <SelectorButton
                          testID="nutrition_tracking_edit_bottle_date_button"
                          icon={<CalendarIcon size={scale(20)} color={palette.gray300} />}
                          placeholder="Tarih Seçin"
                          value={formatDate(editDate)}
                          onPress={() => {
                            if (editDate) {
                              setEditTempDay(editDate.day);
                              setEditTempMonth(editDate.month);
                              setEditTempYear(editDate.year);
                            }
                            setEditSubView("date");
                          }}
                          style={styles.halfSelector}
                        />
                        <SelectorButton
                          testID="nutrition_tracking_edit_bottle_time_button"
                          icon={<ClockIcon size={scale(20)} color={palette.gray300} />}
                          placeholder="Saat Seçin"
                          value={formatTimeDisplay(editStartTime)}
                          onPress={() => {
                            if (editStartTime) {
                              setEditTempStartHour(editStartTime.hour);
                              setEditTempStartMinute(editStartTime.minute);
                            }
                            setEditSubView("startTime");
                          }}
                          style={styles.halfSelector}
                        />
                      </View>
                    </View>
                  </>
                )}

                {/* Butonlar */}
                <View style={{ flexDirection: "row", gap: Gap.md, marginTop: VerticalSpacing.xl }}>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_cancel_button"
                    accessibilityLabel="nutrition_tracking_edit_cancel_button"
                    style={styles.editModalButtonOutline}
                    onPress={cancelEdit}
                  >
                    <Text style={styles.editModalButtonOutlineText}>Vazgeç</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_save_button"
                    accessibilityLabel="nutrition_tracking_edit_save_button"
                    style={styles.editModalButtonFilled}
                    onPress={handleSaveEdit}
                  >
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.editModalButtonGradient}
                    >
                      <Text style={styles.editModalButtonFilledText}>Güncelle</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Alt Görünüm: Tarih Seçimi */}
            {editSubView === "date" && (
              <>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>Tarih Seç</Text>
                <View style={styles.pickerContainer}>
                  <View style={styles.pickerSelector} />
                  <View style={styles.pickersRow}>
                    <DatePickerColumn
                      data={days}
                      selectedValue={editTempDay}
                      onValueChange={setEditTempDay}
                      format={(v) => v.toString().padStart(2, "0")}
                      type="day"
                    />
                    <DatePickerColumn
                      data={generateArray(0, 11)}
                      selectedValue={editTempMonth}
                      onValueChange={setEditTempMonth}
                      format={(v) => months[v]}
                      type="month"
                    />
                    <DatePickerColumn
                      data={years}
                      selectedValue={editTempYear}
                      onValueChange={setEditTempYear}
                      format={(v) => v.toString()}
                      type="year"
                    />
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: Gap.md, marginTop: VerticalSpacing.xl }}>
                  <TouchableOpacity
                    style={styles.editModalButtonOutline}
                    onPress={() => setEditSubView("main")}
                  >
                    <Text style={styles.editModalButtonOutlineText}>Geri</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_date_save_button"
                    accessibilityLabel="nutrition_tracking_edit_date_save_button"
                    style={styles.editModalButtonFilled}
                    onPress={() => {
                      const today = new Date();
                      today.setHours(23, 59, 59, 999);
                      const chosenDate = new Date(
                        editTempYear,
                        editTempMonth,
                        editTempDay,
                      );
                      if (chosenDate > today) {
                        showEditAlert(
                          "Geçersiz Tarih",
                          "Gelecek tarihli kayıt eklenemez.",
                        );
                        return;
                      }
                      setEditDate({
                        day: editTempDay,
                        month: editTempMonth,
                        year: editTempYear,
                      });
                      setEditSubView("main");
                    }}
                  >
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.editModalButtonGradient}
                    >
                      <Text style={styles.editModalButtonFilledText}>Tamam</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Alt Görünüm: Başlangıç Saati / Zaman Seçimi */}
            {editSubView === "startTime" && (
              <>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>
                  {editingRecord?.type === "BREAST" ? "Başlangıç Saati Seç" : "Saat Seç"}
                </Text>
                <View style={styles.pickerContainer}>
                  <View style={styles.pickerSelector} />
                  <View style={styles.timePickersRow}>
                    <TimePickerColumn
                      data={hoursArr}
                      selectedValue={editTempStartHour}
                      onValueChange={setEditTempStartHour}
                      format={(v) => v.toString().padStart(2, "0")}
                    />
                    <Text style={styles.timeSeparator}>:</Text>
                    <TimePickerColumn
                      data={minutesArr}
                      selectedValue={editTempStartMinute}
                      onValueChange={setEditTempStartMinute}
                      format={(v) => v.toString().padStart(2, "0")}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: Gap.md, marginTop: VerticalSpacing.xl }}>
                  <TouchableOpacity
                    style={styles.editModalButtonOutline}
                    onPress={() => setEditSubView("main")}
                  >
                    <Text style={styles.editModalButtonOutlineText}>Geri</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_start_time_save_button"
                    accessibilityLabel="nutrition_tracking_edit_start_time_save_button"
                    style={styles.editModalButtonFilled}
                    onPress={() => {
                      if (editingRecord?.type === "BREAST" && editEndTime) {
                        const startMin = editTempStartHour * 60 + editTempStartMinute;
                        const endMin = editEndTime.hour * 60 + editEndTime.minute;
                        if (startMin >= endMin) {
                          showEditAlert(
                            "Geçersiz Saat",
                            "Başlangıç saati bitiş saatinden önce olmalıdır.",
                          );
                          return;
                        }
                      }
                      if (editDate) {
                        const startDateTime = new Date(
                          editDate.year,
                          editDate.month,
                          editDate.day,
                          editTempStartHour,
                          editTempStartMinute,
                        );
                        const futureError = validateNotFutureDatetime(startDateTime);
                        if (futureError) {
                          showEditAlert("Geçersiz Tarih", futureError);
                          return;
                        }
                      }
                      setEditStartTime({ hour: editTempStartHour, minute: editTempStartMinute });
                      setEditSubView("main");
                    }}
                  >
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.editModalButtonGradient}
                    >
                      <Text style={styles.editModalButtonFilledText}>Tamam</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Alt Görünüm: Bitiş Saati Seçimi */}
            {editSubView === "endTime" && (
              <>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>Bitiş Saati Seç</Text>
                <View style={styles.pickerContainer}>
                  <View style={styles.pickerSelector} />
                  <View style={styles.timePickersRow}>
                    <TimePickerColumn
                      data={hoursArr}
                      selectedValue={editTempEndHour}
                      onValueChange={setEditTempEndHour}
                      format={(v) => v.toString().padStart(2, "0")}
                    />
                    <Text style={styles.timeSeparator}>:</Text>
                    <TimePickerColumn
                      data={minutesArr}
                      selectedValue={editTempEndMinute}
                      onValueChange={setEditTempEndMinute}
                      format={(v) => v.toString().padStart(2, "0")}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: Gap.md, marginTop: VerticalSpacing.xl }}>
                  <TouchableOpacity
                    style={styles.editModalButtonOutline}
                    onPress={() => setEditSubView("main")}
                  >
                    <Text style={styles.editModalButtonOutlineText}>Geri</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_end_time_save_button"
                    accessibilityLabel="nutrition_tracking_edit_end_time_save_button"
                    style={styles.editModalButtonFilled}
                    onPress={() => {
                      if (editStartTime) {
                        const startMin = editStartTime.hour * 60 + editStartTime.minute;
                        const endMin = editTempEndHour * 60 + editTempEndMinute;
                        if (endMin <= startMin) {
                          showEditAlert(
                            "Geçersiz Saat",
                            "Bitiş saati başlangıç saatinden sonra olmalıdır.",
                          );
                          return;
                        }
                      }
                      if (editDate) {
                        const endDateTime = new Date(
                          editDate.year,
                          editDate.month,
                          editDate.day,
                          editTempEndHour,
                          editTempEndMinute,
                        );
                        const futureError = validateNotFutureDatetime(endDateTime);
                        if (futureError) {
                          showEditAlert("Geçersiz Tarih", futureError);
                          return;
                        }
                      }
                      setEditEndTime({ hour: editTempEndHour, minute: editTempEndMinute });
                      setEditSubView("main");
                    }}
                  >
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.editModalButtonGradient}
                    >
                      <Text style={styles.editModalButtonFilledText}>Tamam</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Alt Görünüm: Biberon Miktarı Seçimi */}
            {editSubView === "amount" && (
              <>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>Beslenme Miktarı</Text>
                <View style={styles.pickerContainer}>
                  <View style={styles.amountPickerSelector} />
                  <View style={styles.amountPickerRow}>
                    <AmountPickerColumn
                      data={digitsArr}
                      selectedValue={editTempHundreds}
                      onValueChange={setEditTempHundreds}
                    />
                    <AmountPickerColumn
                      data={digitsArr}
                      selectedValue={editTempTens}
                      onValueChange={setEditTempTens}
                    />
                    <AmountPickerColumn
                      data={digitsArr}
                      selectedValue={editTempOnes}
                      onValueChange={setEditTempOnes}
                    />
                    <View style={styles.mlContainer}>
                      <Text style={styles.mlText}>ml</Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: Gap.md, marginTop: VerticalSpacing.xl }}>
                  <TouchableOpacity
                    style={styles.editModalButtonOutline}
                    onPress={() => setEditSubView("main")}
                  >
                    <Text style={styles.editModalButtonOutlineText}>Geri</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="nutrition_tracking_edit_amount_save_button"
                    accessibilityLabel="nutrition_tracking_edit_amount_save_button"
                    style={styles.editModalButtonFilled}
                    onPress={() => {
                      setEditAmount(editTempHundreds * 100 + editTempTens * 10 + editTempOnes);
                      setEditSubView("main");
                    }}
                  >
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.editModalButtonGradient}
                    >
                      <Text style={styles.editModalButtonFilledText}>Tamam</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}
            {/* Modal İçi Tasarıma Uygun Popup / Alert Overlay */}
            {editAlertVisible && (
              <View style={styles.modalAlertOverlay}>
                <View style={styles.deleteModalContent}>
                  <WarningIcon size={scale(48)} />
                  <Text
                    testID="nutrition_tracking_edit_alert_title"
                    accessibilityLabel="nutrition_tracking_edit_alert_title"
                    style={styles.deleteModalTitle}
                  >
                    {editAlertTitle}
                  </Text>
                  <Text style={styles.deleteModalSubtitle}>
                    {editAlertMessage}
                  </Text>
                  <View style={{ width: "100%", marginTop: VerticalSpacing.md }}>
                    <TouchableOpacity
                      testID="nutrition_tracking_edit_alert_confirm_button"
                      accessibilityLabel="nutrition_tracking_edit_alert_confirm_button"
                      style={{ width: "100%", height: verticalScale(44) }}
                      onPress={() => setEditAlertVisible(false)}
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
              </View>
            )}
          </View>
        </Modal>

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
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: { width: scale(40), alignItems: "flex-start" },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { width: scale(40), alignItems: "flex-end" },
  tabContainer: {
    flexDirection: "row",
    marginTop: VerticalSpacing.xs,
    marginBottom: VerticalSpacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    position: "relative",
  },
  tabText: { ...TextStyles.h6SemiBold, color: palette.gray500 },
  activeTabText: { color: palette.gray500 },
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
  scrollView: { flex: 1 },
  scrollViewContent: { flexGrow: 1 },
  content: { paddingHorizontal: HorizontalSpacing.md },
  topSection: { alignItems: "center", marginTop: VerticalSpacing.md },
  totalLabel: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  totalValue: { ...TextStyles.h1Medium, color: palette.gray500 },
  timerSection: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Gap.xl,
    marginBottom: VerticalSpacing["2xl"],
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
      android: { elevation: 8 },
    }),
  },
  breastLabel: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
  },
  activeBreastLabel: { color: palette.white },
  timerValue: { ...TextStyles.h4Regular, color: palette.gray500 },
  manualButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xl,
    borderRadius: scale(32),
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Gap.md,
  },
  manualButtonText: { ...TextStyles.h6Medium, color: palette.white },
  bottleContent: {
    alignItems: "center",
    gap: VerticalGap.xl,
    paddingTop: VerticalSpacing["2xs"],
  },
  inputSection: { width: "100%" },
  inputLabel: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.md,
    backgroundColor: palette.white,
  },
  amountInputText: { ...TextStyles.bodyMediumRegular, color: palette.gray300 },
  amountInputTextFilled: { color: palette.gray500 },
  selectorRow: { flexDirection: "row", gap: Gap.md },
  selectorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Gap.sm,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: palette.gray100 || "#E5E7EB",
    borderRadius: scale(12),
    backgroundColor: palette.white,
  },
  halfSelector: { flex: 1 },
  selectorText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    flex: 1,
  },
  selectorTextFilled: { color: palette.gray500 },
  saveBottleButtonWrapper: {
    alignSelf: "center",
    marginTop: VerticalSpacing.xs,
  },
  saveBottleButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xl,
    borderRadius: scale(32),
    alignItems: "center",
    justifyContent: "center",
  },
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
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    borderRadius: scale(12),
    padding: HorizontalSpacing.md,
  },
  historyItemContent: { flex: 1, marginLeft: HorizontalSpacing.md },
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
  historyItemTitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
  },
  historyItemTime: { ...TextStyles.bodySmallRegular, color: palette.gray400 },
  historyItemDuration: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
  },
  rightActionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: VerticalSpacing["2xs"],
    gap: scale(6),
  },
  editAction: {
    backgroundColor: "#6781F5",
    justifyContent: "center",
    alignItems: "center",
    width: scale(72),
    height: "100%",
    borderRadius: scale(12),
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
    height: "100%",
    borderRadius: scale(12),
  },
  deleteActionText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    marginTop: VerticalSpacing["2xs"],
  },
  editSideButtonsRow: {
    flexDirection: "row",
    gap: Gap.md,
    marginTop: VerticalSpacing.xs,
  },
  editSideButton: {
    flex: 1,
    paddingVertical: VerticalSpacing.sm,
    borderRadius: scale(12),
    borderWidth: 1.5,
    borderColor: palette.gray100 || "#E5E7EB",
    backgroundColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
  editSideButtonActive: {
    borderColor: "#6781F5",
    backgroundColor: "#F0F4FF",
  },
  editSideButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
  editSideButtonTextActive: {
    ...TextStyles.bodyMediumMedium,
    color: "#6781F5",
    fontWeight: "700",
  },
  editModalButtonOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#6781F5",
    borderRadius: scale(100),
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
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
  },
  editModalButtonFilledText: { ...TextStyles.h7Medium, color: palette.white },
  editInlineErrorText: {
    ...TextStyles.labelSmallRegular,
    color: palette.red || "#D03E3E",
    marginTop: verticalScale(6),
  },
  modalAlertOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.56)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.xl,
    zIndex: 9999,
    elevation: 9999,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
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
  modal: { justifyContent: "flex-end", margin: 0 },
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
  },
  modalContent: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom:
      Platform.OS === "ios" ? VerticalSpacing["2xl"] : VerticalSpacing.xl,
  },
  modalHandle: {
    width: scale(62),
    height: verticalScale(5),
    backgroundColor: palette.gray500,
    borderRadius: scale(2.5),
    alignSelf: "center",
    marginBottom: VerticalSpacing.md,
  },
  modalTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
    marginBottom: VerticalSpacing.xl,
    paddingBottom: VerticalSpacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
  },
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: VerticalSpacing["2xl"],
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
  amountPickerSelector: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: HorizontalSpacing["3xl"],
    right: HorizontalSpacing["3xl"],
    height: ITEM_HEIGHT,
    backgroundColor: palette.gray50 || "#F3F4F6",
    borderRadius: scale(8),
    zIndex: 0,
  },
  amountPickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  amountPickerColumn: { width: scale(50), height: "100%" },
  mlContainer: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: HorizontalSpacing.xs,
  },
  mlText: { ...TextStyles.h5Medium, color: palette.gray500 },
  pickerColumn: { flex: 1, height: "100%" },
  dayColumn: { flex: 0.8 },
  monthColumn: { flex: 1.2 },
  yearColumn: { flex: 1 },
  timeColumn: { flex: 1, maxWidth: scale(80) },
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
  timeTextUnselected: { ...TextStyles.h4Regular, color: palette.gray300 },
  timeTextSelected: { ...TextStyles.h2Medium, color: palette.gray500 },
  amountTextUnselected: { ...TextStyles.h7Medium, color: palette.gray200 },
  amountTextSelected: { ...TextStyles.h6Medium, color: palette.gray500 },
  timeSeparator: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
    marginHorizontal: HorizontalSpacing.xs,
  },
  saveButton: { marginTop: VerticalSpacing.xs },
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
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
  plusIconContainer: {
    position: "absolute",
    left: 50,
    top: "50%",
    marginTop: -12,
    zIndex: 1,
    pointerEvents: "none",
  },
});
