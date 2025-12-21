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
import { useNavigation, useFocusEffect } from "@react-navigation/native";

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

const BabySleepTrackingStartSleepScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { getTodaySleepRecords, calculateTotalSleep, addSleepRecord } =
    useAuth();

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const intervalRef = useRef(null);

  const todayRecords = getTodaySleepRecords();
  const totalSleep = calculateTotalSleep();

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
    if (!isRunning) {
      const now = Date.now();
      setStartTime(now);
      setIsRunning(true);
    } else {
      const endTime = Date.now();
      await addSleepRecord({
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

  // Gradient yüksekliği - ekranın %60'ı
  const gradientHeight = height * 0.64;

  return (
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
              <TouchableOpacity onPress={handleTimerPress} activeOpacity={0.9}>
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
                navigation.navigate("MyBabySleepTrackingLoginSleep")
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
                <View key={record.id} style={styles.recordItem}>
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
              );
            })}
          </ScrollView>
        )}
      </View>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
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
});
