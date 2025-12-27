// screens/QuarterlyRecapScreen.js
import React, { useEffect, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  useWindowDimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons - Correct file names from assets/icons
import RecapClosed from "../../assets/icons/RecapClosed.svg";
import RecapStar from "../../assets/icons/RecapStar.svg";
import RecapCircle from "../../assets/icons/RecapCircle.svg";
import RecapSleep from "../../assets/icons/RecapSleep.svg";
import RecapNutrition from "../../assets/icons/RecapNutrition.svg";
import RecapWeight from "../../assets/icons/RecapWeight.svg";
import RecapHeight from "../../assets/icons/RecapHeight.svg";

const QuarterlyRecapScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const { babies, sleepRecords, nutritionRecords, growthRecords } = useAuth();

  // Get baby data from route params or use first baby
  const babyIndex = route.params?.babyIndex ?? 0;
  const quarterMonth = route.params?.quarterMonth ?? 3;
  const baby = babies?.[babyIndex];

  // If no baby, go back to Home
  useEffect(() => {
    if (!baby && babies !== undefined) {
      navigation.navigate("Main", { screen: "Home" });
    }
  }, [baby, babies, navigation]);

  // Mark recap as shown when screen mounts
  useEffect(() => {
    const markAsShown = async () => {
      if (baby?.id && quarterMonth) {
        const key = `quarterly_recap_shown_${baby.id}_${quarterMonth}`;
        await AsyncStorage.setItem(key, "true");
      }
    };
    markAsShown();
  }, [baby?.id, quarterMonth]);

  // Calculate quarterly stats
  const quarterlyStats = useMemo(() => {
    if (!baby)
      return { sleepDays: 0, nutritionMl: 0, weightGain: 0, heightGain: 0 };

    const birthDate = new Date(baby.birthDate);
    const quarterStartDate = new Date(birthDate);
    quarterStartDate.setMonth(quarterStartDate.getMonth() + quarterMonth - 3);
    const quarterEndDate = new Date(birthDate);
    quarterEndDate.setMonth(quarterEndDate.getMonth() + quarterMonth);

    // Calculate total sleep in the quarter (convert to days)
    const quarterSleepRecords = (sleepRecords || []).filter((record) => {
      const recordDate = new Date(record.startDate);
      return recordDate >= quarterStartDate && recordDate <= quarterEndDate;
    });

    const totalSleepMinutes = quarterSleepRecords.reduce((sum, record) => {
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return sum + Math.floor((end - start) / (1000 * 60));
    }, 0);

    const sleepDays = Math.floor(totalSleepMinutes / (60 * 24));

    // Calculate total nutrition (ml) in the quarter
    const quarterNutritionRecords = (nutritionRecords || []).filter(
      (record) => {
        const recordDate = new Date(record.createdAt);
        return recordDate >= quarterStartDate && recordDate <= quarterEndDate;
      }
    );

    const totalNutritionMl = quarterNutritionRecords.reduce((sum, record) => {
      if (record.type === "bottle" || record.type === "biberon") {
        return sum + (record.amount || 0);
      }
      return sum;
    }, 0);

    // Calculate weight gain in the quarter
    const quarterWeightRecords = (growthRecords?.kilo || [])
      .filter((record) => {
        const recordDate = new Date(record.createdAt);
        return recordDate >= quarterStartDate && recordDate <= quarterEndDate;
      })
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    let weightGain = 0;
    if (quarterWeightRecords.length >= 2) {
      const firstWeight = quarterWeightRecords[0].value;
      const lastWeight =
        quarterWeightRecords[quarterWeightRecords.length - 1].value;
      weightGain = Math.round(((lastWeight - firstWeight) / 1000) * 10) / 10;
    } else if (quarterWeightRecords.length === 1) {
      weightGain = Math.round((quarterWeightRecords[0].value / 1000) * 10) / 10;
    }

    // Calculate height gain in the quarter
    const quarterHeightRecords = (growthRecords?.boy || [])
      .filter((record) => {
        const recordDate = new Date(record.createdAt);
        return recordDate >= quarterStartDate && recordDate <= quarterEndDate;
      })
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    let heightGain = 0;
    if (quarterHeightRecords.length >= 2) {
      const firstHeight = quarterHeightRecords[0].value;
      const lastHeight =
        quarterHeightRecords[quarterHeightRecords.length - 1].value;
      heightGain = Math.round((lastHeight - firstHeight) * 10) / 10;
    } else if (quarterHeightRecords.length === 1) {
      heightGain = quarterHeightRecords[0].value;
    }

    return {
      sleepDays,
      nutritionMl: totalNutritionMl,
      weightGain: Math.abs(weightGain),
      heightGain: Math.abs(heightGain),
    };
  }, [baby, sleepRecords, nutritionRecords, growthRecords, quarterMonth]);

  const handleClose = () => {
    navigation.navigate("Main", { screen: "Home" });
  };

  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  // Türkçe iyelik eki helper fonksiyonu
  const getIyelikEki = (name) => {
    if (!name) return "'ın";

    const lastChar = name.slice(-1).toLowerCase();
    const vowels = ["a", "e", "ı", "i", "o", "ö", "u", "ü"];
    const backVowels = ["a", "ı", "o", "u"];

    // Son harfi bul (sesli mi sessiz mi)
    const isLastVowel = vowels.includes(lastChar);

    // İsmin son sesli harfini bul (kalın mı ince mi)
    let lastVowelInName = "";
    for (let i = name.length - 1; i >= 0; i--) {
      if (vowels.includes(name[i].toLowerCase())) {
        lastVowelInName = name[i].toLowerCase();
        break;
      }
    }

    if (isLastVowel) {
      // Sesli harfle bitiyorsa: 'nın veya 'nin
      return backVowels.includes(lastVowelInName) ? "'nın" : "'nin";
    } else {
      // Sessiz harfle bitiyorsa: 'ın, 'in, 'un, 'ün
      if (backVowels.includes(lastVowelInName)) {
        return lastVowelInName === "o" || lastVowelInName === "u"
          ? "'un"
          : "'ın";
      } else {
        return lastVowelInName === "ö" || lastVowelInName === "ü"
          ? "'ün"
          : "'in";
      }
    }
  };
  // If no baby, show nothing (will redirect)
  if (!baby) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={["#FDE0FF", "#D6E4FF"]}
          style={styles.gradientBackground}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </View>
    );
  }

  const babyName = baby.name || "Bebek";

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />

      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientBackground}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.7}
          >
            <RecapClosed width={scale(28)} height={scale(28)} />
          </TouchableOpacity>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Main Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.mainTitle}>
                {babyName}
                {getIyelikEki(babyName)} {quarterMonth} Aylık Gelişimi
              </Text>
            </View>

            {/* Star decoration */}
            <View style={styles.starContainer}>
              <RecapStar width={scale(60)} height={scale(60)} />
            </View>

            {/* Central Recap Circle Image */}
            <View style={styles.recapContainer}>
              <RecapCircle width={scale(300)} height={scale(300)} />
            </View>

            {/* Subtitle */}
            <Text style={styles.subtitle}>
              {babyName} Geçtiğimiz {quarterMonth} ay içerisinde
            </Text>

            {/* Stats Cards - No background color, transparent */}
            <View style={styles.cardsContainer}>
              <View style={styles.cardsRow}>
                <View style={styles.statCard}>
                  <RecapSleep width={scale(56)} height={scale(56)} />
                  <Text style={styles.statText}>
                    {quarterlyStats.sleepDays} gün uyuyarak{"\n"}geçirdi
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <RecapNutrition width={scale(56)} height={scale(56)} />
                  <Text style={styles.statText}>
                    Toplam {formatNumber(quarterlyStats.nutritionMl)}ml{"\n"}
                    beslendi
                  </Text>
                </View>
              </View>

              <View style={styles.cardsRow}>
                <View style={styles.statCard}>
                  <RecapWeight width={scale(56)} height={scale(56)} />
                  <Text style={styles.statText}>
                    Toplam {quarterlyStats.weightGain} kg aldı
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <RecapHeight width={scale(56)} height={scale(56)} />
                  <Text style={styles.statText}>
                    Toplam {quarterlyStats.heightGain} cm uzadı
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

export default QuarterlyRecapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBackground: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["2xl"],
  },
  closeButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? verticalScale(50) : verticalScale(40),
    right: HorizontalSpacing.md,
    zIndex: 10,
    padding: scale(8),
  },
  titleContainer: {
    alignItems: "center",
    marginTop: verticalScale(30),
    paddingHorizontal: HorizontalSpacing.md,
  },
  mainTitle: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    color: "#6481F6",
  },
  starContainer: {
    position: "absolute",
    top: verticalScale(100),
    left: HorizontalSpacing.xs,
    zIndex: 5,
  },
  recapContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(5),
    marginBottom: verticalScale(5),
  },
  subtitle: {
    ...TextStyles.h6Medium,
    color: palette.gray400,
    textAlign: "center",
    marginBottom: VerticalSpacing.lg,
  },
  cardsContainer: {
    gap: Gap.md,
  },
  cardsRow: {
    flexDirection: "row",
    gap: Gap.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderRadius: scale(16),
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(12),
    alignItems: "center",
    justifyContent: "center",
    minHeight: verticalScale(140),
  },
  statText: {
    ...TextStyles.bodyMediumMedium,
    color: "#5D5D5D",
    textAlign: "center",
    marginTop: VerticalSpacing.sm,
    lineHeight: moderateScale(20),
  },
});
