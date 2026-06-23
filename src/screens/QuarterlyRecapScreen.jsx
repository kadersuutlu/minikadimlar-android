import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StatusBar,
  ActivityIndicator,
  PanResponder,
  BackHandler,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import { RecapTextStyles } from "../constants/Typography";

import Slide1Bg from "../../assets/recap/slide1-bg.svg";
import Slide2Bg from "../../assets/recap/slide2-bg.svg";
import Slide3Bg from "../../assets/recap/slide3-bg.svg";
import Slide4Bg from "../../assets/recap/slide4-bg.svg";
import Slide5Bg from "../../assets/recap/slide5-bg.svg";

// Sıra: Uyku → Beslenme → Kilo → Boy → Özet
const SLIDE_THEMES = [
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide1Bg },
  { bg: "#BFDDFF", title: "#1A5AC4", BgComp: Slide2Bg },
  { bg: "#EAE0F5", title: "#6F5495", BgComp: Slide3Bg },
  { bg: "#DCEAEB", title: "#527663", BgComp: Slide4Bg },
  { bg: "#FD978B", title: "#FFFFFF", BgComp: Slide5Bg },
];

const TOTAL_SLIDES = 5;
const FIGMA_WIDTH = 375;
const FIGMA_HEIGHT = 812;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const formatNumber = (value, maximumFractionDigits = 1) =>
  new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits,
  }).format(Number(value) || 0);

const formatDuration = (totalMinutes) => {
  const safeMinutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const days = Math.floor(safeMinutes / 1440);
  const hours = Math.floor((safeMinutes % 1440) / 60);
  const minutes = safeMinutes % 60;
  const parts = [];

  if (days > 0) parts.push(`${days} gün`);
  if (hours > 0) parts.push(`${hours} saat`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes} dakika`);

  return parts.join(" ");
};

const formatBreastfeedingDuration = (totalMinutes) =>
  formatDuration(totalMinutes);

const formatBottleLiters = (totalBottleMl) => {
  const milliliters = Math.max(0, Number(totalBottleMl) || 0);
  const liters = milliliters / 1000;
  const fractionDigits =
    liters === 0 || liters % 1 === 0 ? 0 : liters < 1 ? 2 : 1;
  return `${formatNumber(liters, fractionDigits)} L`;
};

const createRecapTexts = (data = {}) => {
  const sleepDuration = formatDuration(data.totalSleepMinutes);
  const bottleAmount = formatBottleLiters(data.totalBottleMl);
  const breastfeedingDuration = formatBreastfeedingDuration(
    data.totalBreastfeedingMinutes,
  );

  const sleepSlideText = `Toplam ${sleepDuration}\nuyuyarak geçirdi`;
  const sleepSummaryText = `Toplam ${sleepDuration} uyudu`;
  const feedingSlideText = `Toplam ${bottleAmount} beslendi\nve\n${breastfeedingDuration} süt\nemerek geçirdi`;
  const feedingSummaryText = `Toplam ${bottleAmount} beslendi ve ${breastfeedingDuration} süt emerek geçirdi`;
  const weightText = `Toplam ${formatNumber(data.weightGainKg)} kg aldı`;
  const heightText = `Toplam ${formatNumber(data.heightGainCm)} cm uzadı`;

  return {
    sleepSlideText,
    sleepSummaryText,
    feedingSlideText,
    feedingSummaryText,
    weightText,
    heightText,
  };
};

const buildPossessive = (name) => {
  if (!name) return "";
  const lastChar = name[name.length - 1].toLocaleLowerCase("tr-TR");
  const vowels = "aeıioöuü";
  let lastVowel = null;

  for (let i = name.length - 1; i >= 0; i--) {
    const ch = name[i].toLocaleLowerCase("tr-TR");
    if (vowels.includes(ch)) {
      lastVowel = ch;
      break;
    }
  }

  let suffix;
  switch (lastVowel) {
    case "a":
    case "ı":
      suffix = "ın";
      break;
    case "e":
    case "i":
      suffix = "in";
      break;
    case "o":
    case "u":
      suffix = "un";
      break;
    case "ö":
    case "ü":
      suffix = "ün";
      break;
    default:
      suffix = "ın";
  }

  const isVowelEnding = vowels.includes(lastChar);
  return isVowelEnding ? `'n${suffix}` : `'${suffix}`;
};

const RecapScreen = ({ route, navigation }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { babyId, quarterMonth } = route.params || {};
  const { babies, fetchQuarterlyRecap, markRecapAsShown } = useAuth();

  const baby = babies.find((b) => b.id === babyId) || babies[0];
  const babyName = baby?.name || "";
  const possessive = buildPossessive(babyName);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [recapData, setRecapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRecap();
  }, []);

  useEffect(() => {
    const onBackPress = () => {
      handleClose();
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => sub.remove();
  }, []);

  const loadRecap = async () => {
    if (!baby?.id) {
      handleClose();
      setLoading(false);
      return;
    }

    setLoading(true);
    const result = await fetchQuarterlyRecap(baby.id, 3);

    if (result.success) {
      setRecapData(result.data);
      if (Number.isFinite(Number(quarterMonth))) {
        await markRecapAsShown(baby.id, Number(quarterMonth));
      }
    } else {
      setError(result.error || "Özet verileri alınamadı.");
    }

    setLoading(false);
  };

  const goToNext = () => {
    setCurrentSlide((slide) => Math.min(slide + 1, TOTAL_SLIDES - 1));
  };

  const goToPrev = () => {
    setCurrentSlide((slide) => Math.max(slide - 1, 0));
  };

  const handleClose = () => {
    console.log("🚪 Recap kapatılıyor...");
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: "Main" }],
      });
    }
  };

  const handleTap = (event) => {
    const { locationX } = event.nativeEvent;
    if (locationX < screenWidth * 0.33) goToPrev();
    else goToNext();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return (
          Math.abs(gestureState.dx) > 20 &&
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy)
        );
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50) goToNext();
        else if (gestureState.dx > 50) goToPrev();
      },
    }),
  ).current;

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: "#FFEAE0" }]}>
        <ActivityIndicator size="large" color="#D16C60" />
      </SafeAreaView>
    );
  }

  if (error || !recapData) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: "#FFEAE0" }]}>
        <Text style={styles.errorText}>{error || "Veri bulunamadı"}</Text>
        <TouchableOpacity onPress={handleClose} style={styles.errorBtn}>
          <Text style={styles.errorBtnText}>Kapat</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const theme = SLIDE_THEMES[currentSlide];
  const BgComp = theme.BgComp;
  const isSummary = currentSlide === TOTAL_SLIDES - 1;
  const compactLayout = screenHeight < 740 || screenWidth < 360;
  const figmaScale = Math.min(
    screenWidth / FIGMA_WIDTH,
    screenHeight / FIGMA_HEIGHT,
  );
  const recapTexts = createRecapTexts(recapData);

  const titleDynamicStyle = {
    top: screenHeight * (114 / FIGMA_HEIGHT),
    fontSize: clamp(35 * figmaScale, compactLayout ? 30 : 33, 36),
    lineHeight: clamp(42 * figmaScale, compactLayout ? 36 : 39, 43),
  };

  const bodyWrapperDynamicStyle = {
    top: screenHeight * (330 / FIGMA_HEIGHT),
    height: screenHeight * (112 / FIGMA_HEIGHT),
  };

  const slideTextStyle = {
    width: screenWidth * (225 / FIGMA_WIDTH),
    fontSize: clamp(21 * figmaScale, compactLayout ? 17 : 19, 22),
    lineHeight: clamp(27 * figmaScale, compactLayout ? 22 : 25, 28),
  };

  const slideTexts = [
    recapTexts.sleepSlideText,
    recapTexts.feedingSlideText,
    recapTexts.weightText,
    recapTexts.heightText,
  ];

  return (
    <View
      style={[styles.container, { backgroundColor: theme.bg }]}
      {...panResponder.panHandlers}
    >
      <StatusBar barStyle="dark-content" backgroundColor={theme.bg} />

      {BgComp && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <BgComp width="100%" height="100%" />
        </View>
      )}

      {!isSummary && (
        <TouchableWithoutFeedback onPress={handleTap}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {!isSummary && (
          <View style={styles.progressContainer} pointerEvents="none">
            {Array.from({ length: TOTAL_SLIDES - 1 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressSegment,
                  {
                    backgroundColor:
                      i <= currentSlide
                        ? "#FFFFFF"
                        : "rgba(255, 255, 255, 0.42)",
                  },
                ]}
              />
            ))}
          </View>
        )}

        {isSummary && (
          <TouchableOpacity
            style={styles.invisibleCloseHitArea}
            onPress={handleClose}
            activeOpacity={0.7}
          />
        )}

        <View
          style={[styles.content, isSummary && styles.summaryContent]}
          pointerEvents="box-none"
        >
          {!isSummary ? (
            <>
              <Text
                maxFontSizeMultiplier={1.05}
                adjustsFontSizeToFit
                minimumFontScale={0.86}
                numberOfLines={2}
                style={[
                  RecapTextStyles.slideTitle,
                  styles.titleCentered,
                  titleDynamicStyle,
                  { color: theme.title },
                ]}
              >
                {babyName}
                {possessive}
                {"\n"}3 Aylık Gelişimi
              </Text>

              <View
                style={[styles.bodyWrapper, bodyWrapperDynamicStyle]}
                pointerEvents="none"
              >
                <Text
                  maxFontSizeMultiplier={1.05}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  numberOfLines={currentSlide === 1 ? 4 : 3}
                  style={[styles.bodyText, slideTextStyle]}
                >
                  {slideTexts[currentSlide] || "Veri yok"}
                </Text>
              </View>
            </>
          ) : (
            <SummarySlide
              babyName={babyName}
              recapTexts={recapTexts}
              compact={compactLayout}
              screenWidth={screenWidth}
              screenHeight={screenHeight}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const SummarySlide = ({
  babyName,
  recapTexts,
  compact,
  screenWidth,
  screenHeight,
}) => {
  const figmaScale = Math.min(screenWidth / FIGMA_WIDTH, screenHeight / FIGMA_HEIGHT);
  const items = [
    recapTexts.sleepSummaryText,
    recapTexts.feedingSummaryText,
    recapTexts.weightText,
    recapTexts.heightText,
  ];

  const containerDynamicStyle = {
    paddingTop: screenHeight * (132 / FIGMA_HEIGHT),
    paddingHorizontal: screenWidth * (16 / FIGMA_WIDTH),
  };

  const titleDynamicStyle = {
    fontSize: clamp(28 * figmaScale, compact ? 24 : 26, 29),
    lineHeight: clamp(35 * figmaScale, compact ? 29 : 32, 36),
    marginBottom: screenHeight * (30 / FIGMA_HEIGHT),
  };

  const cardDynamicStyle = {
    height: screenHeight * (374 / FIGMA_HEIGHT),
    borderRadius: 24 * figmaScale,
    paddingHorizontal: screenWidth * (22 / FIGMA_WIDTH),
    paddingVertical: screenHeight * (27 / FIGMA_HEIGHT),
  };

  const itemTextDynamicStyle = {
    fontSize: clamp(18 * figmaScale, compact ? 15 : 17, 19),
    lineHeight: clamp(24 * figmaScale, compact ? 20 : 22, 25),
  };

  return (
    <View style={[summaryStyles.container, containerDynamicStyle]}>
      <Text
        maxFontSizeMultiplier={1.05}
        style={[RecapTextStyles.summaryTitle, summaryStyles.title, titleDynamicStyle]}
      >
        {babyName} son 3 ayda;
      </Text>

      <View style={[summaryStyles.card, cardDynamicStyle]}>
        {items.map((text, i) => (
          <View key={i} style={summaryStyles.row}>
            <View style={summaryStyles.bulletOuter}>
              <View style={summaryStyles.bulletMiddle}>
                <View style={summaryStyles.bulletInner} />
              </View>
            </View>
            <Text
              maxFontSizeMultiplier={1.05}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              numberOfLines={i === 1 ? 3 : 2}
              style={[summaryStyles.itemText, itemTextDynamicStyle]}
            >
              {text}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  progressContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 4,
  },
  progressSegment: { flex: 1, height: 2, borderRadius: 2 },
  invisibleCloseHitArea: {
    position: "absolute",
    top: 58,
    right: 4,
    width: 64,
    height: 64,
    zIndex: 10,
  },
  content: { flex: 1, paddingHorizontal: 24 },
  summaryContent: { paddingHorizontal: 0 },
  titleCentered: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
  },
  bodyWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  bodyText: {
    fontFamily: "Inter-SemiBold",
    letterSpacing: 0,
    color: "#FFFFFF",
    textAlign: "center",
  },
  errorText: {
    color: "#D16C60",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
  },
  errorBtn: {
    backgroundColor: "#D16C60",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  errorBtnText: { color: "#FFFFFF", fontSize: 16 },
});

const summaryStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
  },
  title: {
    color: "#FFFFFF",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    justifyContent: "space-between",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
  },
  bulletOuter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletMiddle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
  },
  itemText: {
    flex: 1,
    fontFamily: "Inter-Regular",
    color: "#FFFFFF",
  },
});

export default RecapScreen;
