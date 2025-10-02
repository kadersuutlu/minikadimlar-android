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
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";

import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import Notification from "../../assets/icons/Notification.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import SleepingBabyEmpty from "../../assets/icons/SleepingBabyEmpty.svg";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const BabySleepTrackingStartSleepScreen = () => {
  const navigation = useNavigation();
  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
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
            {/* Üst Kısım - Icon ve Süre */}
            <View style={styles.topSection}>
              <SleepingBaby width={75} height={75} />
              <View style={styles.sleepTitle}>
                <Text style={styles.totalSleepTime}>Toplam Uyku Süresi</Text>
                <Text style={styles.totalsleeptimeValue}>0 Saat 0 Dakika</Text>
              </View>
            </View>

            {/* Kronometre */}
            <View style={styles.timerSection}>
              <View style={styles.outherRound}>
                <View style={styles.innerRound}>
                  <Text style={styles.timerLabel}>Uykuyu Başlat</Text>
                  <Text style={styles.timerValue}>00:00:00</Text>
                </View>
              </View>
            </View>

            {/* Button */}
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

      {/* Uyku Geçmişi Kartı - Gradient'in üstünde */}
      <View style={styles.sleephistoryCard}>
        <Text style={styles.sleephistoryTitle}>Uyku Geçmişi</Text>
        <View style={styles.sleephistoryContent}>
          <SleepingBabyEmpty width={60} height={60} />
          <Text style={styles.sleephistorysubTitle}>
            Bugün bebeğinizin uykusunu{"\n"}kaydetmediniz
          </Text>
        </View>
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
    backgroundColor: "#D6E4FF",
  },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 20,
  },
  safeArea: {
    paddingHorizontal: 16,
  },
  bottomSafeArea: {
    backgroundColor: "#FAFAFA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    color: "#363F48",
  },
  allContent: {
    paddingTop: 32,
    paddingHorizontal: 16,
    alignItems: "flex-start",
  },
  topSection: {
    flexDirection: "row", // Yan yana
    alignItems: "center",
    gap: 24,
    marginBottom: 32,
    alignSelf: "flex-start", // Kronometre ile araya boşluk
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
    alignSelf: "center", // ✅ Kendisi ortalanmış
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
    // Platform'a göre shadow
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
    alignSelf: "center", // ✅ Button ortalanmış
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
  sleephistoryContainer: {
    flex: 1,
    backgroundColor: "#FAFAFA", // Dış alan
  },
  sleephistoryCard: {
    backgroundColor: "#FFFFFF", // ✅ Beyaz kart
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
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
    paddingTop: 32,
    paddingBottom: 24,
  },
  sleephistoryContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  sleephistorysubTitle: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    textAlign: "center",
  },
});
