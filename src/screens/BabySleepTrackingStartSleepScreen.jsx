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

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";
import SleepingBabyEmptyRectangle from "../../assets/icons/SleepingBabyEmptyRectangle.svg";
import RedCross from "../../assets/icons/RedCross.svg";
import Warning from "../../assets/icons/Warning.svg";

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

// Warning Icon Component (for modal)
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
    getTodaySleepRecords,
    calculateTotalSleep,
    addSleepRecord,
    deleteSleepRecord,
    babies,
  } = useAuth();

  // Get babyId from route params or use first baby
  const babyId = route.params?.babyId || babies?.[0]?.id;
  const currentBaby = babies?.find((b) => b.id === babyId) || babies?.[0];

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const intervalRef = useRef(null);
  const swipeableRefs = useRef({});

  // Get records for current baby
  const todayRecords = getTodaySleepRecords(babyId);
  const totalSleep = calculateTotalSleep(babyId);

  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey((prev) => prev + 1);
    }, [])
  );

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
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
  }, [isRunning, startTime]);

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  };

  const handleTimerPress = async () => {
    if (!babyId) {
      alert("Lütfen önce bir bebek ekleyin");
      return;
    }

    if (!isRunning) {
      const now = Date.now();
      setStartTime(now);
      setIsRunning(true);
    } else {
      const endTime = Date.now();
      await addSleepRecord({
        babyId: babyId,
        startDate: new Date(startTime).toISOString(),
        endDate: new Date(endTime).toISOString(),
        type: "timer",
      });

      setIsRunning(false);
      setElapsedTime(0);
      setStartTime(null);
      setRefreshKey((prev) => prev + 1);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Delete handlers
  const handleDeletePress = (record) => {
    setRecordToDelete(record);
    setDeleteModalVisible(true);
    // Close all swipeables
    Object.values(swipeableRefs.current).forEach((ref) => ref?.close());
  };

  const confirmDelete = async () => {
    if (recordToDelete && deleteSleepRecord) {
      await deleteSleepRecord(recordToDelete.id);
      setRefreshKey((prev) => prev + 1);
    }
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setRecordToDelete(null);
  };

  // Render right actions for swipeable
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

  // Delete Confirmation Modal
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

  // Gradient yüksekliği - ekranın %60'ı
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
              <Notification width={scale(32)} height={scale(32)} />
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
                  onPress={handleTimerPress}
                  activeOpacity={0.9}
                >
                  <View style={styles.outherRound}>
                    <View style={styles.innerRound}>
                      <Text style={styles.timerLabel}>
                        {isRunning ? "Uykuyu Bitir" : "Uykuyu Başlat"}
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
          {todayRecords.length === 0 ? (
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
              {[...todayRecords].reverse().map((record) => {
                const start = new Date(record.startDate);
                const end = new Date(record.endDate);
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
