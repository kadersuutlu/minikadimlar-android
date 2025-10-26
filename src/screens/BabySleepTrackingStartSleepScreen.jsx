import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  Platform,
} from "react-native";
import { useState, useEffect, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";

import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";
import SleepingBabyEmptyRectangle from "../../assets/icons/SleepingBabyEmptyRectangle.svg";
import { useAuth } from "../context/AuthContext";
import React from "react";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const BabySleepTrackingStartSleepScreen = () => {
  const navigation = useNavigation();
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

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#D6E4FF", "#FDE0FF"]}
        style={styles.gradientContainer}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} />
            </TouchableOpacity>
            <Text style={[Typography.styles.h5Semibold, styles.title]}>
              Uyku Takibi
            </Text>
            <Notification width={32} height={32} />
          </View>

          <View style={styles.allContent}>
            <View style={styles.topSection}>
              <SleepingBaby width={75} height={75} />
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
                colors={["#6781F5", "#54A2FE"]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.buttonGradient}
              >
                <View style={styles.buttonContent}>
                  <ButtonPlus width={24} height={24} />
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
            <SleepingBabyEmpty width={60} height={60} />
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
                  <SleepingBabyEmptyRectangle width={44} height={44} />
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
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 20,
  },
  safeArea: {
    paddingHorizontal: 16,
  },
  bottomSafeArea: {
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 0,
    paddingVertical: 12,
  },
  title: {
    color: "#363F48",
  },
  allContent: {
    paddingTop: 32,
    paddingHorizontal: 16,
  },
  topSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginBottom: 32,
  },
  sleepTitle: {
    gap: 2,
  },
  totalSleepTime: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
  },
  totalsleeptimeValue: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
  },
  timerSection: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
    width: "100%",
  },
  outherRound: {
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: "transparent",
    borderWidth: 0.5,
    borderColor: "#768CEF",
    alignItems: "center",
    justifyContent: "center",
  },
  innerRound: {
    width: 154,
    height: 154,
    borderRadius: 200,
    backgroundColor: "#768CEF",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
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
    ...Typography.styles.h7Medium,
    color: "#FFFFFF",
  },
  timerValue: {
    ...Typography.styles.h3Medium,
    color: "#FFFFFF",
  },
  buttonGradient: {
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonContainer: {
    alignSelf: "center",
    marginBottom: 20,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    ...Typography.styles.h6Medium,
    color: "white",
  },
  sleephistoryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 16,
    paddingTop: 24,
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
    ...Typography.styles.h6SemiBold,
    color: "#363F48",
    paddingLeft: 16,
    marginBottom: 24,
  },
  sleephistoryContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingTop: 32,
  },
  sleephistorysubTitle: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    textAlign: "center",
  },
  recordsList: {
    flex: 1,
  },
  recordItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  recordInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recordDuration: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
  },
  recordTime: {
    ...Typography.styles.bodySmallRegular,
    color: "#868C91",
  },
});
