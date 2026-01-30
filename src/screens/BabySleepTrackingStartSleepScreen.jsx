// screens/BabySleepTrackingStartSleepScreen.js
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
import { scale, verticalScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";
import SleepingBabyEmptyRectangle from "../../assets/icons/SleepingBabyEmptyRectangle.svg";

// Delete Icon Component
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

// Warning Icon Component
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

  // ✅ Backend fonksiyonları
  const {
    babies,
    startSleepTracking,
    endSleepTracking,
    getSleepTrackingByDate,
    deleteSleepTracking,
  } = useAuth();

  // Get babyId from route params or use first baby
  const babyId = route.params?.babyId || babies?.[0]?.id;
  const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];

  // ✅ Backend state'leri
  const [sleepRecords, setSleepRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // ✅ Timer state'leri
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentSleepId, setCurrentSleepId] = useState(null);
  const [timerStartTime, setTimerStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // ✅ UI state'leri
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const intervalRef = useRef(null);
  const swipeableRefs = useRef({});

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  // ✅ 1. TIMER START
  const handleStartSleep = async () => {
    if (!babyId) {
      Alert.alert("Hata", "Lütfen önce bir bebek ekleyin");
      return;
    }

    const startTime = new Date().toISOString();
    console.log("🛌 Uyku başlatılıyor:", { babyId, startTime });

    const result = await startSleepTracking(babyId, startTime);

    if (result.success) {
      console.log("✅ Uyku başladı, ID:", result.data.id);

      setCurrentSleepId(result.data.id);
      setIsTimerRunning(true);
      setTimerStartTime(new Date(startTime).getTime());

      // Timer state'i sakla
      await AsyncStorage.setItem("currentSleepId", result.data.id.toString());
      await AsyncStorage.setItem("timerStartTime", startTime);
    } else {
      console.error("❌ Uyku başlatma hatası:", result.error);
      Alert.alert("Hata", result.error || "Uyku takibi başlatılamadı");
    }
  };

  // ✅ 2. TIMER STOP
  const handleStopSleep = async () => {
    const endTime = new Date().toISOString();

    if (!currentSleepId) {
      Alert.alert("Hata", "Aktif uyku kaydı bulunamadı");
      return;
    }

    console.log("🛌 Uyku sonlandırılıyor:", { currentSleepId, endTime });

    const result = await endSleepTracking(currentSleepId, endTime);

    if (result.success) {
      console.log("✅ Uyku bitti");

      setIsTimerRunning(false);
      setCurrentSleepId(null);
      setTimerStartTime(null);
      setElapsedTime(0);

      await AsyncStorage.removeItem("currentSleepId");
      await AsyncStorage.removeItem("timerStartTime");

      await fetchSleepRecords();
    } else {
      console.error("❌ Uyku sonlandırma hatası:", result.error);
      Alert.alert("Hata", result.error || "Uyku takibi sonlandırılamadı");
    }
  };

  // ✅ 3. KAYITLARI ÇEK
  // ✅ 3. KAYITLARI ÇEK - DÜZELTİLMİŞ
  const fetchSleepRecords = async () => {
    if (!babyId) {
      console.log("⚠️ fetchSleepRecords: babyId yok");
      return;
    }

    setLoading(true);
    const dateStr = selectedDate.toISOString().split("T")[0]; // "2026-01-29"
    console.log("📞 fetchSleepRecords:", { babyId, dateStr });

    const result = await getSleepTrackingByDate(babyId, dateStr);

    if (result.success) {
      // ✅ YENİ: Backend nested format kontrolü
      let records = [];

      if (Array.isArray(result.records) && result.records.length > 0) {
        // Backend format: [{ babyId, data: [...] }]
        if (result.records[0]?.data && Array.isArray(result.records[0].data)) {
          console.log("📦 Backend nested format: [{ babyId, data: [...] }]");
          records = result.records[0].data;
        } else {
          // Direct array
          console.log("📦 Backend direct array format");
          records = result.records;
        }
      }

      console.log("✅ Uyku kayıtları alındı:", records.length);
      setSleepRecords(records); // ✅ DOĞRU: setSleepRecords
    } else {
      console.error("❌ Uyku kayıtları alınamadı:", result.error);
      setSleepRecords([]); // ✅ DOĞRU: setSleepRecords
    }

    setLoading(false);
  };

  // ✅ 4. KAYIT SİL
  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    // Close all swipeables
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;

    console.log("🗑️ Uyku kaydı siliniyor:", recordToDelete.id);

    const result = await deleteSleepTracking(recordToDelete.id);

    if (result.success) {
      console.log("✅ Uyku kaydı silindi");
      await fetchSleepRecords();
      setRefreshKey((prev) => prev + 1);
    } else {
      console.error("❌ Silme hatası:", result.error);
      Alert.alert("Hata", result.error || "Kayıt silinemedi");
    }

    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // ====================================
  // HESAPLAMALAR
  // ====================================

  // ✅ Total sleep hesapla (frontend'de)
  const calculateTotalSleep = () => {
    const totalMs = sleepRecords.reduce((acc, record) => {
      if (!record.startedAt || !record.endedAt) return acc;

      const start = new Date(record.startedAt);
      const end = new Date(record.endedAt);
      const durationMs = end - start;
      return acc + durationMs;
    }, 0);

    // Eğer timer çalışıyorsa onu da ekle
    const activeMs = isTimerRunning ? elapsedTime : 0;
    const total = totalMs + activeMs;

    const hours = Math.floor(total / (1000 * 60 * 60));
    const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));

    return { hours, minutes };
  };

  const totalSleep = calculateTotalSleep();

  // ====================================
  // EFFECTS
  // ====================================

  // Component mount - İlk yükleme
  useEffect(() => {
    if (babyId) {
      fetchSleepRecords();
    }
  }, [babyId, selectedDate]);

  // Timer restore - Uygulama açıldığında
  // Timer restore - Uygulama açıldığında
  useEffect(() => {
    const restoreTimer = async () => {
      const savedSleepId = await AsyncStorage.getItem("currentSleepId");
      const savedStartTime = await AsyncStorage.getItem("timerStartTime");

      // ✅ YENİ: Token kontrolü ekle
      const token = await AsyncStorage.getItem("accessToken");

      if (savedSleepId && savedStartTime && token) {
        console.log("⏰ Timer restore ediliyor:", {
          savedSleepId,
          savedStartTime,
        });
        setCurrentSleepId(savedSleepId);
        setTimerStartTime(new Date(savedStartTime).getTime());
        setIsTimerRunning(true);
      } else if (savedSleepId && !token) {
        // ✅ YENİ: Token yoksa timer state'ini temizle
        console.log("⚠️ Token yok, eski timer state temizleniyor...");
        await AsyncStorage.removeItem("currentSleepId");
        await AsyncStorage.removeItem("timerStartTime");
      }
    };

    restoreTimer();
  }, []);
  // Timer interval - Her saniye güncelle
  useEffect(() => {
    if (isTimerRunning && timerStartTime) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - timerStartTime);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning, timerStartTime]);

  // Focus effect - Ekrana dönüldüğünde yenile
  useFocusEffect(
    React.useCallback(() => {
      if (babyId) {
        fetchSleepRecords();
      }
      setRefreshKey((prev) => prev + 1);
    }, [babyId]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0",
    )}:${String(seconds).padStart(2, "0")}`;
  };

  const handleBackPress = () => {
    navigation.goBack();
  };
  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  // ====================================
  // RENDER FUNCTIONS
  // ====================================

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
              <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
                <ArrowLeft width={scale(24)} height={scale(24)} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Uyku Takibi</Text>
              <TouchableOpacity
                style={styles.notificationButton}
                onPress={handleNotificationPress} // ← EKLE
              >
                <Notification width={scale(32)} height={scale(32)} />
              </TouchableOpacity>
            </View>

            <View style={styles.allContent}>
              <View style={styles.topSection}>
                <SleepingBaby width={scale(75)} height={scale(75)} />
                <View style={styles.sleepTitle}>
                  <Text style={styles.totalSleepTime}>Toplam Uyku Süresi</Text>
                  <Text style={styles.totalsleeptimeValue}>
                    {totalSleep.hours} Saat {totalSleep.minutes} Dakika
                  </Text>
                </View>
              </View>

              <View style={styles.timerSection}>
                <TouchableOpacity
                  onPress={isTimerRunning ? handleStopSleep : handleStartSleep}
                  activeOpacity={0.9}
                >
                  <View style={styles.outherRound}>
                    <View style={styles.innerRound}>
                      <Text style={styles.timerLabel}>
                        {isTimerRunning ? "Uykuyu Bitir" : "Uykuyu Başlat"}
                      </Text>
                      <Text style={styles.timerValue}>
                        {formatTime(elapsedTime)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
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
          <Text style={styles.sleephistoryTitle}>Uyku Geçmişi</Text>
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
              <Text style={styles.sleephistorysubTitle}>
                Bugün bebeğinizin uykusunu{"\n"}kaydetmediniz
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.recordsList}
              showsVerticalScrollIndicator={false}
            >
              {[...sleepRecords].reverse().map((record) => {
                // ✅ Backend'den gelen field'lar: startedAt, endedAt
                const start = new Date(record.startedAt);
                const end = new Date(record.endedAt);
                const duration = Math.floor((end - start) / (1000 * 60));
                const hours = Math.floor(duration / 60);
                const mins = duration % 60;

                return (
                  <Swipeable
                    key={record.id}
                    ref={(ref) => (swipeableRefs.current[record.id] = ref)}
                    renderRightActions={() => renderRightActions(record)}
                    rightThreshold={40}
                    overshootRight={false}
                  >
                    <View style={styles.recordItem}>
                      <SleepingBabyEmptyRectangle
                        width={scale(44)}
                        height={scale(44)}
                      />
                      <View style={styles.recordInfo}>
                        <Text style={styles.recordDuration}>
                          {hours > 0 ? `${hours} Saat ` : ""}
                          {mins} Dakika
                        </Text>
                        <Text style={styles.recordTime}>
                          {start.getHours().toString().padStart(2, "0")}:
                          {start.getMinutes().toString().padStart(2, "0")} -{" "}
                          {end.getHours().toString().padStart(2, "0")}:
                          {end.getMinutes().toString().padStart(2, "0")}
                        </Text>
                      </View>
                    </View>
                  </Swipeable>
                );
              })}
            </ScrollView>
          )}
        </View>

        <DeleteConfirmationModal />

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
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
  },
  bottomSafeArea: {
    backgroundColor: palette.white,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: VerticalSpacing.xs,
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },

  // All Content
  allContent: {
    flex: 1,
    paddingTop: VerticalSpacing.xl,
    paddingHorizontal: HorizontalSpacing.md,
  },

  // Top Section
  topSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: Gap.xl,
  },
  sleepTitle: {
    gap: VerticalGap.xs,
  },
  totalSleepTime: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  totalsleeptimeValue: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },

  // Timer Section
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
      android: {
        elevation: 8,
      },
    }),
  },
  timerLabel: {
    ...TextStyles.h7Medium,
    color: palette.white,
  },
  timerValue: {
    ...TextStyles.h3Medium,
    color: palette.white,
  },

  // Button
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
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
  },

  // Sleep History Card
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
      android: {
        elevation: 4,
      },
    }),
  },
  sleephistoryTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    paddingLeft: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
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

  // Records List
  recordsList: {
    flex: 1,
  },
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
  recordDuration: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  recordTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
  },

  // Delete Action (Swipe)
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

  // Delete Modal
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
});
