import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  useWindowDimensions,
  Alert,
  Modal as RNModal,
  AppState,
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
import { TextStyles, FontFamily } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import { toLocalISOString } from "../utils/dateValidation";
import {
  ACTIVE_TIMER_TYPES,
  saveActiveTimer,
  loadActiveTimer,
  clearActiveTimer,
} from "../utils/activeTimerStorage";
import BabySelectorBar from "../components/BabySelectorBar";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";
import SleepingBabyEmptyRectangle from "../../assets/icons/SleepingBabyEmptyRectangle.svg";
import Warning from "../../assets/icons/Warning.svg";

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

const BabySleepTrackingStartSleepScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();

  const {
    babies,
    startSleepTracking,
    endSleepTracking,
    getSleepTracking,
    getSleepTrackingByDate,
    deleteSleepTracking,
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

  const [sleepRecords, setSleepRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentSleepId, setCurrentSleepId] = useState(null);
  const [timerStartTime, setTimerStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isTimerBusy, setIsTimerBusy] = useState(false);

  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertModalTitle, setAlertModalTitle] = useState("");
  const [alertModalMessage, setAlertModalMessage] = useState("");

  const showAlert = (title, message) => {
    setAlertModalTitle(title);
    setAlertModalMessage(message);
    setAlertModalVisible(true);
  };

  const intervalRef = useRef(null);
  const swipeableRefs = useRef({});
  // Başlat/Bitir aksiyonunun kendisi tekrar girişe kapalı (çift dokunma / race condition)
  const timerBusyRef = useRef(false);
  const isTimerRunningRef = useRef(false);
  const currentSleepIdRef = useRef(null);
  const timerStartTimeRef = useRef(null);
  const lastActionTimeRef = useRef(0);

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  // Çift dokunma koruması (Throttle + Synchronous Ref Lock)
  const handleToggleTimer = async () => {
    const now = Date.now();
    if (now - lastActionTimeRef.current < 600) return;
    if (timerBusyRef.current) return;

    lastActionTimeRef.current = now;
    timerBusyRef.current = true;
    setIsTimerBusy(true);

    try {
      if (isTimerRunningRef.current) {
        await handleStopSleep();
      } else {
        await handleStartSleep();
      }
    } finally {
      timerBusyRef.current = false;
      setIsTimerBusy(false);
    }
  };

  // FIX 3: toLocalISOString → UTC yerine lokal saat gönder (3 saatlik fark düzeltildi)
  const handleStartSleep = async () => {
    if (!babyId) {
      showAlert(
        "Hata",
        "Bebek bilgisi bulunamadı. Lütfen bir bebek ekleyin.",
      );
      return;
    }
    if (isTimerRunningRef.current) return;

    const startTime = toLocalISOString(new Date());
    const startMs = Date.now();
    let result = await startSleepTracking(babyId, startTime);

    // Eğer backend'de önceki oturumdan açık kalmış bir uyku kaydı varsa önce onu senkronize et / sonlandır ve tekrar dene
    if (
      !result.success &&
      typeof result?.error === "string" &&
      result.error.toLowerCase().includes("aktif bir uyku")
    ) {
      await fetchSleepRecords();
      if (!isTimerRunningRef.current) {
        result = await startSleepTracking(babyId, toLocalISOString(new Date()));
      } else {
        return;
      }
    }

    if (result.success && result.data && result.data.id) {
      const newId = String(result.data.id);
      currentSleepIdRef.current = newId;
      timerStartTimeRef.current = startMs;
      isTimerRunningRef.current = true;

      setCurrentSleepId(newId);
      setTimerStartTime(startMs);
      setElapsedTime(0);
      setIsTimerRunning(true);

      // Sayaç, başlatıldığı bebeğe bağlı saklanır
      await saveActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId, {
        id: newId,
        startedAt: startTime,
      });
    } else {
      showAlert(
        "Uyku Başlatılamadı",
        result?.error ||
          "Uyku takibi başlatılırken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  const handleStopSleep = async () => {
    const sleepIdToStop = currentSleepIdRef.current;
    if (!sleepIdToStop) {
      isTimerRunningRef.current = false;
      currentSleepIdRef.current = null;
      timerStartTimeRef.current = null;
      setIsTimerRunning(false);
      setCurrentSleepId(null);
      setElapsedTime(0);
      setTimerStartTime(null);
      await clearActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);
      return;
    }

    const startMs = timerStartTimeRef.current || timerStartTime;
    const durationMs = startMs ? (Date.now() - startMs) : elapsedTime;
    const sleepIdToSend = isNaN(Number(sleepIdToStop))
      ? sleepIdToStop
      : Number(sleepIdToStop);

    // Hemen durdurulmuş olarak işaretle ki çift dokunuşta tekrar bu ID sonlandırılmaya çalışılmasın
    isTimerRunningRef.current = false;
    currentSleepIdRef.current = null;
    timerStartTimeRef.current = null;

    setIsTimerRunning(false);
    setCurrentSleepId(null);
    setElapsedTime(0);
    setTimerStartTime(null);
    await clearActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);

    // 1 saniyeden (< 1000 ms) kısa süreli anlık bas-bırak durumunda 0 saniyelik anlamsız kayıt oluşmasını engelle
    if (durationMs < 1000) {
      try {
        await deleteSleepTracking(sleepIdToSend);
      } catch (err) {
        console.log("Kısa süreli uyku kaydı silinirken hata:", err);
      }

      await fetchSleepRecords();
      showAlert("Kayıt Oluşturulmadı", "Uyku süresi 1 saniyeden kısa olduğu için kayıt kaydedilmedi.");
      return;
    }

    const endTime = toLocalISOString(new Date());
    const result = await endSleepTracking(sleepIdToSend, endTime);
    if (result.success) {
      if (result.data) {
        setSleepRecords((prev) => {
          const exists = prev.some((r) => String(r.id) === String(result.data.id));
          if (exists) {
            return prev.map((r) =>
              String(r.id) === String(result.data.id) ? { ...r, ...result.data } : r
            );
          }
          return [...prev, result.data];
        });
      }
      // Sunucudan o bebeğe ait güncel kayıtları çek
      await fetchSleepRecords();
    } else {
      showAlert(
        "Uyku Bitirilemedi",
        result?.error ||
          "Uyku kaydı sonlandırılırken bir hata oluştu. Sayaç sıfırlandı.",
      );
    }
  };

  const extractSleepRecordsList = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      if (raw.length > 0 && Array.isArray(raw[0]?.data)) {
        return raw[0].data;
      }
      if (raw.length > 0 && raw[0] && "babyId" in raw[0] && "data" in raw[0]) {
        return Array.isArray(raw[0].data) ? raw[0].data : [];
      }
      return raw;
    }
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.records)) return extractSleepRecordsList(raw.records);
    return [];
  };

  const fetchSleepRecords = async () => {
    if (!babyId) return;
    setLoading(true);
    const d = selectedDate;
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    try {
      let rawList = [];
      let fetchedFromAll = false;
      // Gece yarısını aşan kayıtların ve aktif (endedAt: null) kayıtların gerçek durumunu korumak için
      if (typeof getSleepTracking === "function") {
        const allResult = await getSleepTracking(babyId);
        if (allResult.success) {
          fetchedFromAll = true;
          rawList = extractSleepRecordsList(allResult.records);
        }
      }

      if (!fetchedFromAll) {
        const byDateResult = await getSleepTrackingByDate(babyId, dateStr);
        if (byDateResult.success) {
          rawList = extractSleepRecordsList(byDateResult.records);
        }
      }

      const savedTimer = await loadActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);
      const activeTimerId =
        currentSleepIdRef.current ||
        (savedTimer?.id ? String(savedTimer.id) : null);

      const completedList = [];
      for (const record of rawList || []) {
        if (!record || !record.startedAt) continue;

        if (!record.endedAt) {
          // Backend'de hala açık (endedAt === null) olan kayıt
          if (activeTimerId && String(record.id) === String(activeTimerId)) {
            // Bu kayıt şu anda aktif çalışan sayacımız; henüz UI'da başlatılmadıysa senkronize et
            if (!isTimerRunningRef.current) {
              const startDt = parseLocalDateTime(record.startedAt);
              const startMs = startDt ? startDt.getTime() : Date.now();
              isTimerRunningRef.current = true;
              currentSleepIdRef.current = String(record.id);
              timerStartTimeRef.current = startMs;
              setCurrentSleepId(String(record.id));
              setTimerStartTime(startMs);
              setElapsedTime(Math.max(0, Date.now() - startMs));
              setIsTimerRunning(true);
            }
            // Aktif devam eden kaydı tamamlanmış geçmiş listesine ekleme
            continue;
          } else {
            // Lokal aktif sayaç yok ama backend'de açık kalmış (ör. önceki çıkıştan kalan) kayıt:
            // Hemen backend'de sonlandır ki süresi artmaya devam etmesin ve sabit kayıt olarak görünsün
            const orphanId = isNaN(Number(record.id))
              ? record.id
              : Number(record.id);
            const startDt = parseLocalDateTime(record.startedAt);
            const durationMs = startDt ? Date.now() - startDt.getTime() : 1000;
            if (durationMs < 1000) {
              try {
                await deleteSleepTracking(orphanId);
              } catch (e) {}
              continue;
            } else {
              const endedAtIso = toLocalISOString(new Date());
              try {
                const endRes = await endSleepTracking(orphanId, endedAtIso);
                if (endRes?.success && endRes.data?.endedAt) {
                  completedList.push(endRes.data);
                  continue;
                }
              } catch (e) {}
              continue;
            }
          }
        } else {
          // Tamamlanmış kayıt (endedAt mevcut)
          if (
            activeTimerId &&
            String(record.id) === String(activeTimerId) &&
            !timerBusyRef.current
          ) {
            await clearActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);
            isTimerRunningRef.current = false;
            currentSleepIdRef.current = null;
            timerStartTimeRef.current = null;
            setIsTimerRunning(false);
            setCurrentSleepId(null);
            setTimerStartTime(null);
            setElapsedTime(0);
          }
          completedList.push(record);
        }
      }

      const filteredRecords = completedList.filter((record) => {
        if (!record.startedAt || !record.endedAt) return false;
        const start = parseLocalDateTime(record.startedAt);
        const end = parseLocalDateTime(record.endedAt);
        if (!start || !end) return false;

        const startDateStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
        if (startDateStr === dateStr) return true;

        const endDateStr = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(2, "0")}`;
        if (endDateStr === dateStr) return true;

        return false;
      });

      setSleepRecords(filteredRecords);
    } catch (error) {
      console.log("Uyku kayıtları yüklenirken hata:", error);
      setSleepRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePress = (record) => {
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
    setRecordToDelete(record);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;

    const recordId = recordToDelete.id;
    if (isTimerRunning && String(recordId) === String(currentSleepId)) {
      setDeleteModalVisible(false);
      setRecordToDelete(null);
      return;
    }

    // Optimistic: önce UI'dan kaldır
    setSleepRecords((prev) => prev.filter((r) => r.id !== recordId));
    setDeleteModalVisible(false);
    setRecordToDelete(null);

    const result = await deleteSleepTracking(recordId);

    if (result.success) {
      await fetchSleepRecords();
    } else {
      await fetchSleepRecords();
    }
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // ====================================
  // HESAPLAMALAR
  // ====================================
  const parseLocalDateTime = (dateString) => {
    if (!dateString) return null;
    if (typeof dateString !== "string") {
      return dateString instanceof Date ? dateString : new Date(dateString);
    }
    if (dateString.endsWith("Z")) {
      return new Date(dateString);
    }
    const withoutTz = dateString.replace(/[+-]\d{2}:?\d{2}$/, "").trim();
    const [datePart, timePart] = withoutTz.split(/[T ]/);
    if (!datePart) return new Date(dateString);
    const [year, month, day] = datePart.split("-").map(Number);
    if (!year || !month || !day) return new Date(dateString);
    if (timePart) {
      const timeParts = timePart.split(":").map((v) => parseInt(v, 10) || 0);
      return new Date(
        year,
        month - 1,
        day,
        timeParts[0] || 0,
        timeParts[1] || 0,
        timeParts[2] || 0,
      );
    }
    return new Date(year, month - 1, day, 0, 0, 0);
  };

  const formatSleepDuration = (totalMs) => {
    const totalSeconds = Math.max(0, Math.floor((totalMs || 0) / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      if (minutes > 0 && seconds > 0) {
        return `${hours} Saat ${minutes} Dakika ${seconds} Saniye`;
      } else if (minutes > 0) {
        return `${hours} Saat ${minutes} Dakika`;
      } else if (seconds > 0) {
        return `${hours} Saat ${seconds} Saniye`;
      }
      return `${hours} Saat`;
    }

    if (minutes > 0) {
      if (seconds > 0) {
        return `${minutes} Dakika ${seconds} Saniye`;
      }
      return `${minutes} Dakika`;
    }

    return `${seconds} Saniye`;
  };

  const calculateTotalSleep = () => {
    const totalMs = sleepRecords.reduce((acc, record) => {
      // Eğer bu kayıt şu anda kronometrede çalışıyorsa, geçmişe ve sabit toplama ekleme
      if (isTimerRunning && String(record.id) === String(currentSleepId)) return acc;
      
      if (!record.startedAt || !record.endedAt) return acc;
      const start = parseLocalDateTime(record.startedAt);
      const end = parseLocalDateTime(record.endedAt);
      if (!start || !end) return acc;
      return acc + (end - start);
    }, 0);
    const activeMs = isTimerRunning ? elapsedTime : 0;
    const total = totalMs + activeMs;
    const totalSeconds = Math.max(0, Math.floor(total / 1000));
    return {
      totalMs: total,
      hours: Math.floor(totalSeconds / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
  };

  const totalSleep = calculateTotalSleep();

  // ====================================
  // EFFECTS
  // ====================================

  const restoreTimer = async () => {
    if (!babyId) return;
    const token = await AsyncStorage.getItem("accessToken");
    if (!token) {
      await clearActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);
      isTimerRunningRef.current = false;
      currentSleepIdRef.current = null;
      timerStartTimeRef.current = null;
      setIsTimerRunning(false);
      setCurrentSleepId(null);
      setTimerStartTime(null);
      setElapsedTime(0);
      return;
    }
    const saved = await loadActiveTimer(ACTIVE_TIMER_TYPES.SLEEP, babyId);
    if (saved?.id && saved?.startedAt) {
      const savedId = String(saved.id);
      const parsedStart = parseLocalDateTime(saved.startedAt);
      const startMs = parsedStart
        ? parsedStart.getTime()
        : new Date(saved.startedAt).getTime();
      isTimerRunningRef.current = true;
      currentSleepIdRef.current = savedId;
      timerStartTimeRef.current = startMs;
      setCurrentSleepId(savedId);
      setTimerStartTime(startMs);
      setElapsedTime(Math.max(0, Date.now() - startMs));
      setIsTimerRunning(true);
    } else {
      isTimerRunningRef.current = false;
      currentSleepIdRef.current = null;
      timerStartTimeRef.current = null;
      setIsTimerRunning(false);
      setCurrentSleepId(null);
      setTimerStartTime(null);
      setElapsedTime(0);
    }
  };

  useEffect(() => {
    setSleepRecords([]);
    isTimerRunningRef.current = false;
    currentSleepIdRef.current = null;
    timerStartTimeRef.current = null;
    setIsTimerRunning(false);
    setCurrentSleepId(null);
    setTimerStartTime(null);
    setElapsedTime(0);
  }, [babyId]);

  useEffect(() => {
    if (isTimerRunning && timerStartTime) {
      setElapsedTime(Math.max(0, Date.now() - timerStartTime));
      intervalRef.current = setInterval(
        () => setElapsedTime(Math.max(0, Date.now() - timerStartTime)),
        1000,
      );
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isTimerRunning, timerStartTime]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        nextAppState === "active" &&
        isTimerRunningRef.current &&
        timerStartTimeRef.current
      ) {
        setElapsedTime(Math.max(0, Date.now() - timerStartTimeRef.current));
      }
    });
    return () => {
      subscription?.remove();
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      const syncOnFocus = async () => {
        await restoreTimer();
        if (!cancelled && babyId) {
          await fetchSleepRecords();
        }
        if (!cancelled) {
          setRefreshKey((prev) => prev + 1);
        }
      };
      syncOnFocus();
      return () => {
        cancelled = true;
      };
    }, [babyId, selectedDate]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  // ====================================
  // RENDER
  // ====================================

  const renderRightActions = (record, index) => (
    <TouchableOpacity
      testID={`sleep_tracking_delete_button_${index}`}
      accessibilityLabel={`sleep_tracking_delete_button_${index}`}
      style={styles.deleteAction}
      onPress={() => handleDeletePress(record)}
      activeOpacity={0.8}
    >
      <DeleteIcon size={scale(24)} color={palette.white} />
      <Text style={styles.deleteActionText}>Sil</Text>
    </TouchableOpacity>
  );

  const gradientHeight = height * 0.64;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <LinearGradient
          colors={palette.gradients.gradient4 || ["#D6E4FF", "#FDE0FF"]}
          style={[styles.gradientContainer, { height: gradientHeight }]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
        >
          <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <View style={styles.header}>
              <TouchableOpacity
                testID="sleep_tracking_back_button"
                onPress={handleBackPress}
                activeOpacity={0.7}
              >
                <ArrowLeft width={scale(24)} height={scale(24)} />
              </TouchableOpacity>
              <Text
                testID="sleep_tracking_title"
                accessibilityLabel="sleep_tracking_title"
                style={styles.headerTitle}
              >
                Uyku Takibi
              </Text>
              <TouchableOpacity
                testID="sleep_tracking_notification_button"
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

            <BabySelectorBar
              babies={babies}
              selectedBabyId={selectedBabyId}
              onSelectBaby={(id) => setSelectedBabyId(id)}
              testIDPrefix="sleep_tracking_baby"
            />

            <View style={styles.allContent}>
              <View style={styles.topSection}>
                <SleepingBaby width={scale(75)} height={scale(75)} />
                <View style={styles.sleepTitle}>
                  <Text style={styles.totalSleepTime}>Toplam Uyku Süresi</Text>
                  <Text
                    testID="sleep_tracking_total_sleep_value"
                    accessibilityLabel="sleep_tracking_total_sleep_value"
                    style={styles.totalsleeptimeValue}
                  >
                    {formatSleepDuration(totalSleep.totalMs)}
                  </Text>
                </View>
              </View>

              <View style={styles.timerSection}>
                <TouchableOpacity
                  testID={
                    isTimerRunning
                      ? "sleep_tracking_stop_button"
                      : "sleep_tracking_start_button"
                  }
                  accessibilityLabel={
                    isTimerRunning
                      ? "sleep_tracking_stop_button"
                      : "sleep_tracking_start_button"
                  }
                  onPress={handleToggleTimer}
                  disabled={isTimerBusy}
                  activeOpacity={0.9}
                >
                  <View style={styles.outherRound}>
                    <View style={styles.innerRound}>
                      <Text style={styles.timerLabel}>
                        {isTimerRunning ? "Uykuyu Bitir" : "Uykuyu Başlat"}
                      </Text>
                      <Text
                        testID="sleep_tracking_timer_value"
                        accessibilityLabel="sleep_tracking_timer_value"
                        style={styles.timerValue}
                      >
                        {formatTime(elapsedTime)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                testID="sleep_tracking_manual_entry_button"
                accessibilityLabel="sleep_tracking_manual_entry_button"
                style={styles.buttonContainer}
                onPress={() =>
                  navigation.navigate("MyBabySleepTrackingLoginSleep", {
                    babyId,
                  })
                }
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={palette.gradients.gradient1 || ["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.buttonGradient}
                >
                  <View style={styles.buttonContent}>
                    <ButtonPlus width={scale(24)} height={scale(24)} />
                    <Text style={styles.buttonText}>Uyku Girişi Yap</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.sleephistoryCard}>
          <View style={styles.historyHeaderRow}>
            <Text
              testID="sleep_tracking_history_title"
              style={styles.sleephistoryTitle}
            >
              Uyku Geçmişi
            </Text>
            {currentBaby?.name && (
              <View style={styles.babyBadge}>
                <Text style={styles.babyBadgeText}>{currentBaby.name}</Text>
              </View>
            )}
          </View>
          {loading ? (
            <View style={styles.sleephistoryContent}>
              <Text style={styles.sleephistorysubTitle}>Yükleniyor...</Text>
            </View>
          ) : sleepRecords.length === 0 ? (
            <View style={styles.sleephistoryContent}>
              <SleepingBabyEmpty
                width={ComponentSpacing.emptyState.iconSize}
                height={ComponentSpacing.emptyState.iconSize}
              />
              <Text
                testID="sleep_tracking_empty_text"
                accessibilityLabel="sleep_tracking_empty_text"
                style={styles.sleephistorysubTitle}
              >
                {currentBaby?.name
                  ? `Bugün ${currentBaby.name} için uyku\nkaydetmediniz`
                  : `Bugün bebeğinizin uykusunu\nkaydetmediniz`}
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.recordsList}
              showsVerticalScrollIndicator={false}
            >
              {[...sleepRecords]
                .filter(
                  (record) =>
                    Boolean(record.startedAt && record.endedAt) &&
                    !(
                      isTimerRunning &&
                      String(record.id) === String(currentSleepId)
                    ),
                )
                .reverse()
                .map((record, index) => {
                const start = parseLocalDateTime(record.startedAt);
                const end = parseLocalDateTime(record.endedAt);
                const durationMs =
                  end && start ? Math.max(0, end - start) : 0;
                const startTimeStr = start
                  ? `${start.getHours().toString().padStart(2, "0")}:${start
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}`
                  : "--:--";
                const endTimeStr = end
                  ? `${end.getHours().toString().padStart(2, "0")}:${end
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}`
                  : "--:--";
                return (
                  <Swipeable
                    key={record.id}
                    ref={(ref) => (swipeableRefs.current[record.id] = ref)}
                    renderRightActions={() => renderRightActions(record, index)}
                    rightThreshold={40}
                    overshootRight={false}
                  >
                    <View
                      testID={`sleep_tracking_history_item_${record.id}`}
                      style={styles.recordItem}
                    >
                      <SleepingBabyEmptyRectangle
                        width={scale(44)}
                        height={scale(44)}
                      />
                      <View style={styles.recordInfo}>
                        <View style={styles.recordDurationRow}>
                          <Text style={styles.recordDuration}>
                            {formatSleepDuration(durationMs)}
                          </Text>
                          {currentBaby?.name && (
                            <View style={styles.recordBabyTag}>
                              <Text style={styles.recordBabyTagText}>
                                {currentBaby.name}
                              </Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.recordTime}>
                          {startTimeStr} - {endTimeStr}
                        </Text>
                      </View>
                    </View>
                  </Swipeable>
                );
              })}
            </ScrollView>
          )}
        </View>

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
              testID="sleep_tracking_delete_confirm_title"
              accessibilityLabel="sleep_tracking_delete_confirm_title"
              style={styles.deleteModalTitle}
            >
              Silmek istediğine emin misin?
            </Text>
            <Text style={styles.deleteModalSubtitle}>
              Bu işlem geri alınmaz!
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                testID="sleep_tracking_delete_confirm_button"
                accessibilityLabel="sleep_tracking_delete_confirm_button"
                style={styles.deleteModalButtonOutline}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="sleep_tracking_delete_cancel_button"
                accessibilityLabel="sleep_tracking_delete_cancel_button"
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

        {/* Modern UI/UX Alert / Warning Modal */}
        <RNModal
          visible={alertModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setAlertModalVisible(false)}
        >
          <View style={styles.alertModalOverlay}>
            <View style={styles.alertModalContent}>
              <View style={styles.warningIconContainer}>
                <Warning width={scale(44)} height={scale(44)} />
              </View>
              <Text
                testID="sleep_tracking_alert_title"
                accessibilityLabel="sleep_tracking_alert_title"
                style={styles.alertModalTitle}
              >
                {alertModalTitle}
              </Text>
              <Text
                testID="sleep_tracking_alert_message"
                accessibilityLabel="sleep_tracking_alert_message"
                style={styles.alertModalSubtitle}
              >
                {alertModalMessage}
              </Text>
              <View style={styles.alertModalButtonWrapper}>
                <TouchableOpacity
                  testID="sleep_tracking_alert_confirm_button"
                  accessibilityLabel="sleep_tracking_alert_confirm_button"
                  style={styles.alertModalConfirmButton}
                  onPress={() => setAlertModalVisible(false)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={["#6781F5", "#54A2FE"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.alertModalConfirmGradient}
                  >
                    <Text style={styles.alertModalConfirmButtonText}>Tamam</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </RNModal>

        <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
        <StatusBar
          backgroundColor="transparent"
          barStyle="dark-content"
          translucent
        />
      </View>
    </GestureHandlerRootView>
  );
};

export default BabySleepTrackingStartSleepScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
  gradientContainer: { width: "100%" },
  safeArea: { flex: 1, paddingHorizontal: HorizontalSpacing.md },
  bottomSafeArea: { backgroundColor: palette.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: VerticalSpacing.xs,
  },
  headerTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  notificationButton: { alignItems: "flex-end" },
  babySelectorWrapper: {
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing["2xs"],
  },
  babySelectorContent: {
    flexDirection: "row",
    gap: Gap.xs,
  },
  babyTab: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing["2xs"],
    borderRadius: scale(20),
    backgroundColor: "rgba(255, 255, 255, 0.45)",
  },
  babyTabActive: {
    backgroundColor: palette.white,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: { elevation: 2 },
    }),
  },
  babyTabText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  babyTabTextActive: {
    ...TextStyles.bodyMediumSemiBold,
    color: "#6781F5",
  },
  allContent: {
    flex: 1,
    paddingTop: VerticalSpacing.lg,
    paddingHorizontal: HorizontalSpacing.md,
  },
  topSection: { flexDirection: "row", alignItems: "center", gap: Gap.xl },
  sleepTitle: { gap: VerticalGap.xs },
  totalSleepTime: { ...TextStyles.bodyMediumRegular, color: palette.gray400 },
  totalsleeptimeValue: { ...TextStyles.h6Medium, color: palette.gray500 },
  timerSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  outherRound: {
    width: scale(190),
    height: scale(190),
    borderRadius: scale(100),
    backgroundColor: "transparent",
    borderWidth: 0.5,
    borderColor: "#768CEF",
    alignItems: "center",
    justifyContent: "center",
  },
  innerRound: {
    width: scale(154),
    height: scale(154),
    borderRadius: scale(200),
    backgroundColor: "#768CEF",
    alignItems: "center",
    justifyContent: "center",
    gap: VerticalGap.sm,
    ...Platform.select({
      ios: {
        shadowColor: "#9198D4",
        shadowOffset: { width: 8, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 32,
      },
      android: { elevation: 8 },
    }),
  },
  timerLabel: { ...TextStyles.h7Medium, color: palette.white },
  timerValue: { ...TextStyles.h3Medium, color: palette.white },
  buttonGradient: {
    borderRadius: scale(32),
    paddingHorizontal: HorizontalSpacing.xl,
    paddingVertical: VerticalSpacing.sm,
  },
  buttonContainer: {
    alignSelf: "center",
    marginBottom: VerticalSpacing["4xl"],
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Gap.sm,
  },
  buttonText: { ...TextStyles.h6Medium, color: palette.white },
  sleephistoryCard: {
    flex: 1,
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xl,
    marginTop: -scale(20),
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
  sleephistoryTitle: {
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
    fontFamily: FontFamily?.semiBold || "Inter-SemiBold",
    color: "#6781F5",
    fontWeight: "600",
  },
  recordDurationRow: {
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
    fontFamily: FontFamily?.medium || "Inter-Medium",
    color: "#6781F5",
    fontWeight: "600",
  },
  sleephistoryContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: ComponentSpacing.emptyState.gap,
    paddingTop: VerticalSpacing.lg,
  },
  sleephistorysubTitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    textAlign: "center",
  },
  recordsList: { flex: 1 },
  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.md,
    gap: Gap.md,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#F0F0F0",
    backgroundColor: palette.white,
  },
  recordInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recordDuration: { ...TextStyles.h6Medium, color: palette.gray500 },
  recordTime: { ...TextStyles.bodySmallRegular, color: palette.gray300 },
  deleteAction: {
    backgroundColor: "#FF4444",
    justifyContent: "center",
    alignItems: "center",
    width: scale(80),
    marginVertical: VerticalSpacing["2xs"],
  },
  deleteActionText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    marginTop: VerticalSpacing["2xs"],
  },
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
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
  alertModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "88%",
    alignItems: "center",
  },
  warningIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  alertModalTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  alertModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
    lineHeight: 20,
  },
  alertModalButtonWrapper: {
    width: "100%",
  },
  alertModalConfirmButton: {
    width: "100%",
    height: verticalScale(44),
  },
  alertModalConfirmGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  alertModalConfirmButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
});
