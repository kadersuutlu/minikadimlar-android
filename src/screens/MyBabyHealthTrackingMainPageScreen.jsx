// screens/MyBabyHealthTrackingMainPageScreen.js
// FIX 1: formatDate → parseBackendDateTime kullanıyor. Backend trackingDate'i UTC
//        döndürür ("2026-10-08T21:00:00Z" = TR 9 Ekim 00:00); tarih kısmını string'ten
//        kesmek 1 gün geri kaydırıyordu. Lokal Date'e çevrilip gün oradan alınıyor.
// FIX 2: confirmDelete → optimistic delete eklendi
// FIX 3: Geçmiş listesi trackingDate'e göre yeniden eskiye sıralanıyor
import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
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
import { parseBackendDateTime } from "../utils/dateValidation";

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
import BabySelectorBar from "../components/BabySelectorBar";

import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import HealthTrackingHeart from "../../assets/icons/HealthTrackingHeart.svg";
import HealthTrackingHeartEmpty from "../../assets/icons/HealthTrackingHeartEmpty.svg";
import ToothIcon from "../../assets/icons/Tooth.svg";
import ToothIconBackground from "../../assets/icons/ToothIconBackground.svg";
import ThermometerIcon from "../../assets/icons/Thermometer.svg";
import ThermometerIconBackground from "../../assets/icons/ThermometerIconBackground.svg";
import SyringeIcon from "../../assets/icons/Syringe.svg";
import SyringeIconBackground from "../../assets/icons/SyringeIconBackground.svg";
import PillIcon from "../../assets/icons/Pill.svg";
import PillIconBackground from "../../assets/icons/PillIconBackground.svg";
import ChevronRight from "../../assets/icons/ChevronRight.svg";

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

// Sağlık geçmişi: en yeni kayıt en üstte.
// Önce trackingDate (yeniden eskiye), aynı anda ise id (büyük = sonra eklenen).
// Eski kod backend sırasını .reverse() ediyordu; geçmiş tarihli eklenen kayıt
// tarihine bakılmadan en üste çıkıyordu.
const getRecordTime = (record) =>
  parseBackendDateTime(record?.trackingDate)?.getTime() ?? 0;

const sortRecordsNewestFirst = (records) =>
  records.slice().sort((a, b) => {
    const diff = getRecordTime(b) - getRecordTime(a);
    if (diff !== 0) return diff;
    return (Number(b?.id) || 0) - (Number(a?.id) || 0);
  });

const MyBabyHealthTrackingMainPageScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    babies,
    getHealthRecordsByCategory,
    getHealthRecordsByBaby,
    deleteHealthRecord,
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

  const [longPressCount, setLongPressCount] = useState(0);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const swipeableRefs = useRef({});

  const [healthRecords, setHealthRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  const fetchHealthRecords = async () => {
    if (!babyId) {
      setHealthRecords([]);
      setLoading(false);
      setFetchError(false);
      return;
    }

    setLoading(true);
    setFetchError(false);

    try {
      const result = await getHealthRecordsByBaby(babyId);

      if (result.success) {
        let records = [];
        if (Array.isArray(result.records) && result.records.length > 0) {
          if (
            result.records[0]?.data &&
            Array.isArray(result.records[0].data)
          ) {
            records = result.records[0].data;
          } else {
            records = result.records;
          }
        }
        setHealthRecords(records);
        setFetchError(false);
      } else {
        setHealthRecords([]);
        setFetchError(true);
        console.error("❌ Sağlık kayıtları alınamadı:", result.error);
      }
    } catch (error) {
      setHealthRecords([]);
      setFetchError(true);
      console.error("❌ fetchHealthRecords exception:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  // FIX 2: optimistic delete — modal anında kapanır, kayıt UI'dan çıkar
  const confirmDelete = async () => {
    if (!recordToDelete) return;
    const recordId = recordToDelete.id;

    // Önce modal'ı kapat ve UI'dan kaldır
    setDeleteModalVisible(false);
    setRecordToDelete(null);
    setHealthRecords((prev) => prev.filter((r) => r.id !== recordId));

    const result = await deleteHealthRecord(recordId);
    if (result.success) {
      // Arka planda listeyi yenile (tutarlılık)
      fetchHealthRecords();
    } else {
      // Backend hata — kaydı geri getir
      fetchHealthRecords();
    }
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // ====================================
  // EFFECTS
  // ====================================

  useEffect(() => {
    if (babyId) fetchHealthRecords();
  }, [babyId]);

  useFocusEffect(
    React.useCallback(() => {
      if (babyId) fetchHealthRecords();
    }, [babyId]),
  );

  // ====================================
  // HELPERS
  // ====================================

  const handleBackPress = () => navigation.goBack();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  const menuItems = [
    {
      id: 1,
      type: "tooth",
      icon: <ToothIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Dişi",
      screenName: "MyBabyHealthTrackingDetail",
      testID: "health_tracking_tooth_button",
      accessibilityLabel: "health_tracking_tooth_button",
    },
    {
      id: 2,
      type: "fever",
      icon: <ThermometerIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Ateşi",
      screenName: "MyBabyHealthTrackingDetail",
      testID: "health_tracking_fever_button",
      accessibilityLabel: "health_tracking_fever_button",
    },
    {
      id: 3,
      type: "vaccine",
      icon: <SyringeIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Aşıları",
      screenName: "MyBabyHealthTrackingDetail",
      testID: "health_tracking_vaccine_button",
      accessibilityLabel: "health_tracking_vaccine_button",
    },
    {
      id: 4,
      type: "medicine",
      icon: <PillIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin İlaçları",
      screenName: "MyBabyHealthTrackingDetail",
      testID: "health_tracking_medicine_button",
      accessibilityLabel: "health_tracking_medicine_button",
    },
  ];

  const handleMenuPress = (item) => {
    navigation.navigate(item.screenName, { type: item.type, babyId });
  };

  const getRecordIcon = (category) => {
    switch (category) {
      case "tooth":
        return <ToothIconBackground width={scale(44)} height={scale(44)} />;
      case "fever":
        return (
          <ThermometerIconBackground width={scale(44)} height={scale(44)} />
        );
      case "vaccine":
        return <SyringeIconBackground width={scale(44)} height={scale(44)} />;
      case "medicine":
        return <PillIconBackground width={scale(44)} height={scale(44)} />;
      default:
        return (
          <HealthTrackingHeartEmpty width={scale(44)} height={scale(44)} />
        );
    }
  };

  const getRecordTitle = (category) => {
    switch (category) {
      case "tooth":
        return "Bebeğimin dişi çıktı";
      case "fever":
        return "Bebeğimin ateşi çıktı";
      case "vaccine":
        return "Bebeğim aşı oldu";
      case "medicine":
        return "Bebeğim ilaca başladı";
      default:
        return "Sağlık Kaydı";
    }
  };

  // Backend trackingDate'i UTC döndürür ("2026-10-08T21:00:00Z" = TR 9 Ekim 00:00).
  // Eski kod split("T")[0] ile UTC gününü alıp 1 gün geri gösteriyordu (9 Ekim → 8 Ekim).
  // parseBackendDateTime → lokal Date → getDate() doğru günü verir (formatTime ile tutarlı).
  const formatDate = (dateString) => {
    const date = parseBackendDateTime(dateString);
    if (!date) return "";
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
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (dateString) => {
    if (!dateString || typeof dateString !== "string") return "";
    try {
      if (dateString.includes("T")) {
        const d = new Date(dateString);
        if (!isNaN(d.getTime())) {
          const hh = String(d.getHours()).padStart(2, "0");
          const mm = String(d.getMinutes()).padStart(2, "0");
          if (hh !== "00" || mm !== "00") {
            return `${hh}:${mm}`;
          }
        }
        const timePart = dateString.split("T")[1];
        if (timePart) {
          const [hh, mm] = timePart.split(":");
          if (hh && mm && (hh !== "00" || mm !== "00")) {
            return `${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
          }
        }
      }
      return "";
    } catch {
      return "";
    }
  };

  const handleLogoPress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) {
      setLongPressCount(0);
    }
  };

  // ====================================
  // RENDER FUNCTIONS
  // ====================================

  const renderRightActions = (record, index) => (
    <TouchableOpacity
      testID={`health_tracking_delete_button_${index}`}
      accessibilityLabel={`health_tracking_delete_button_${index}`}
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
          testID="health_tracking_delete_confirm_title"
          accessibilityLabel="health_tracking_delete_confirm_title"
          style={styles.deleteModalTitle}
        >
          Silmek istediğine emin misin?
        </Text>
        <Text style={styles.deleteModalSubtitle}>Bu işlem geri alınmaz!</Text>
        <View style={styles.deleteModalButtons}>
          <TouchableOpacity
            testID="health_tracking_delete_confirm_button"
            accessibilityLabel="health_tracking_delete_confirm_button"
            style={styles.deleteModalButtonOutline}
            onPress={confirmDelete}
          >
            <Text style={styles.deleteModalButtonOutlineText}>Sil</Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="health_tracking_delete_cancel_button"
            accessibilityLabel="health_tracking_delete_cancel_button"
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
              <Text
                testID="health_tracking_title"
                accessibilityLabel="health_tracking_title"
                style={styles.title}
              >
                Sağlık Takibi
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
          testIDPrefix="health_tracking_baby"
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <TouchableOpacity
              style={styles.topSection}
              onPress={handleLogoPress}
              activeOpacity={DEVELOPER_MODE ? 0.7 : 1}
              disabled={!DEVELOPER_MODE}
            >
              <HealthTrackingHeart width={scale(110)} height={scale(110)} />
              {DEVELOPER_MODE && longPressCount > 0 && (
                <Text style={styles.devModeText}>
                  {5 - longPressCount} kez daha bas
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.menuContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  testID={item.testID}
                  accessibilityLabel={item.testID}
                  style={[
                    styles.menuButton,
                    index !== menuItems.length - 1 && styles.menuButtonBorder,
                  ]}
                  onPress={() => handleMenuPress(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.iconContainer}>{item.icon}</View>
                  <Text style={styles.menuButtonText}>{item.title}</Text>
                  <ChevronRight
                    width={scale(24)}
                    height={scale(24)}
                    color={palette.gray500}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.historySection}>
            <View style={styles.historyHeaderRow}>
              <Text style={styles.historyTitle}>Sağlık Geçmişi</Text>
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
            ) : healthRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <HealthTrackingHeartEmpty
                  width={ComponentSpacing.emptyState.iconSize}
                  height={ComponentSpacing.emptyState.iconSize}
                />
                {fetchError ? (
                  <>
                    <Text
                      testID="health_tracking_error_text"
                      accessibilityLabel="health_tracking_error_text"
                      style={styles.emptyStateText}
                      numberOfLines={3}
                    >
                      {"Sağlık kayıtları yüklenirken\nbir sorun oluştu"}
                    </Text>
                    <TouchableOpacity
                      testID="health_tracking_retry_button"
                      accessibilityLabel="health_tracking_retry_button"
                      onPress={fetchHealthRecords}
                      style={styles.retryButton}
                    >
                      <Text style={styles.retryButtonText}>Tekrar Dene</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <Text
                    testID="health_tracking_empty_text"
                    accessibilityLabel="health_tracking_empty_text"
                    style={styles.emptyStateText}
                    numberOfLines={2}
                  >
                    {currentBaby?.name
                      ? `Henüz ${currentBaby.name} için sağlık hareketlerini\nkaydetmediniz`
                      : "Henüz bebeğinizin sağlık hareketlerini\nkaydetmediniz"}
                  </Text>
                )}
              </View>
            ) : (
              sortRecordsNewestFirst(healthRecords).map(
                (record, index, arr) => (
                  <Swipeable
                    key={record.id || index}
                    ref={(ref) => (swipeableRefs.current[record.id] = ref)}
                    renderRightActions={() => renderRightActions(record, index)}
                    rightThreshold={40}
                    overshootRight={false}
                  >
                    <View style={styles.historyItemWrapper}>
                      <View style={styles.historyItem}>
                        <View style={styles.historyIconContainer}>
                          {getRecordIcon(record.category)}
                        </View>
                        <View style={styles.historyItemContent}>
                          <View style={styles.historyTitleRow}>
                            <Text
                              style={styles.historyItemTitle}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {getRecordTitle(record.category)}
                            </Text>
                            {currentBaby?.name && (
                              <View style={styles.recordBabyTag}>
                                <Text style={styles.recordBabyTagText}>
                                  {currentBaby.name}
                                </Text>
                              </View>
                            )}
                          </View>
                          <Text
                            style={styles.historyItemSubtitle}
                            numberOfLines={2}
                          >
                            {record.notes?.trim() || "Not eklenmedi"}
                          </Text>
                        </View>
                        <View style={styles.historyItemRight}>
                          <Text style={styles.historyItemDate}>
                            {formatDate(record.trackingDate)}
                          </Text>
                          {formatTime(record.trackingDate) ? (
                            <Text style={styles.historyItemTime}>
                              {formatTime(record.trackingDate)}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                      {index < arr.length - 1 && (
                        <View style={styles.historyDivider} />
                      )}
                    </View>
                  </Swipeable>
                ),
              )
            )}
          </View>
        </ScrollView>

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

export default MyBabyHealthTrackingMainPageScreen;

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
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xl"],
  },
  topSection: { alignItems: "center", marginBottom: VerticalSpacing.xl },
  menuContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    borderWidth: 0.5,
    borderColor: palette.gray100 || "#E8E8E8",
    overflow: "hidden",
    marginBottom: VerticalSpacing.xl,
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: HorizontalSpacing.md,
    backgroundColor: palette.white,
  },
  menuButtonBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: palette.gray100 || "#E8E8E8",
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: palette.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: HorizontalSpacing.sm,
  },
  menuButtonText: {
    flex: 1,
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
  },
  historySection: {
    flex: 1,
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    paddingHorizontal: HorizontalSpacing.md,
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
    marginTop: HorizontalSpacing.lg,
    marginBottom: VerticalSpacing["3xs"],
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
    marginBottom: 2,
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
    justifyContent: "center",
    paddingVertical: ComponentSpacing.emptyState.paddingVertical,
    paddingHorizontal: ComponentSpacing.emptyState.paddingHorizontal,
    gap: ComponentSpacing.emptyState.gap,
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    textAlign: "center",
    marginTop: VerticalSpacing.md,
  },
  retryButton: {
    marginTop: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.xl,
    paddingVertical: VerticalSpacing.sm,
    backgroundColor: "#6781F5",
    borderRadius: scale(20),
  },
  retryButtonText: {
    ...TextStyles.h7Medium,
    color: palette.white,
  },
  historyItemWrapper: {
    width: "100%",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xs,
  },
  historyIconContainer: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),
    justifyContent: "center",
    alignItems: "center",
    marginRight: HorizontalSpacing.sm,
  },
  historyItemContent: {
    flex: 1,
    justifyContent: "center",
    marginRight: HorizontalSpacing.sm,
  },
  historyItemTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: 2,
  },
  historyItemSubtitle: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    fontSize: moderateScale(13),
  },
  historyItemRight: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  historyItemDate: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    fontSize: moderateScale(12),
    textAlign: "right",
  },
  historyItemTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    fontSize: moderateScale(11),
    textAlign: "right",
    marginTop: 2,
  },
  historyDivider: {
    height: 1,
    backgroundColor: palette.gray100 || "#F3F4F6",
    marginLeft: scale(58),
    marginVertical: VerticalSpacing["3xs"],
  },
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
  devModeText: {
    ...TextStyles.bodySmallRegular,
    color: "#FF4444",
    marginTop: VerticalSpacing.xs,
    fontSize: moderateScale(12),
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
