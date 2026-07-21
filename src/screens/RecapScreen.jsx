// src/screens/RecapScreen.jsx (veya QuarterlyRecapScreen.jsx)
// ✅ TOPLAM 5 SLIDE — Figma tasarımına uygun
// ✅ Slide 5 (özet) SVG kullanıyor (içinde X var, üstüne görünmez TouchableOpacity koyduk)

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  PanResponder,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import { RecapTextStyles } from "../constants/Typography";

import Slide1Bg from "../../assets/recap/slide1-bg.svg";
import Slide2Bg from "../../assets/recap/slide2-bg.svg";
import Slide3Bg from "../../assets/recap/slide3-bg.svg";
import Slide4Bg from "../../assets/recap/slide4-bg.svg";
import Slide5Bg from "../../assets/recap/slide5-bg.svg"; // ✅ Özet slide (içinde X var)

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ✅ 5 SLIDE — sıra: Uyku → Beslenme → Kilo → Boy → Özet
const SLIDE_THEMES = [
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide1Bg }, // 1. Uyku
  { bg: "#BFDDFF", title: "#1A5AC4", BgComp: Slide2Bg }, // 2. Beslenme
  { bg: "#EAE0F5", title: "#6F5495", BgComp: Slide3Bg }, // 3. Kilo
  { bg: "#DCEAEB", title: "#527663", BgComp: Slide4Bg }, // 4. Boy
  { bg: "#FD978B", title: "#FFFFFF", BgComp: Slide5Bg }, // 5. Özet (X butonu SVG içinde)
];

const TOTAL_SLIDES = 5;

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
  const { babyId } = route.params || {};
  const { babies, fetchQuarterlyRecap, markRecapAsShown } = useAuth();

  const baby = babies.find((b) => b.id === babyId) || babies[0];
  const babyName = baby?.name || "";
  const possessive = buildPossessive(babyName);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [recapData, setRecapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (baby?.id) {
      markRecapAsShown(baby.id).then(() => {
        console.log("✅ Recap mark edildi:", baby.id);
      });
    }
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
      setError("Bebek bulunamadı");
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchQuarterlyRecap(baby.id, 3);
    if (result.success) {
      const data = result.data;
      // Anlamlı veri var mı kontrol et
      // Backend 0 değerleriyle text döndürebilir ("0 saat uyudu" gibi)
      // Bu durumda recap göstermek anlamsız
      const hasData =
        data.sleepText ||
        data.totalFedText ||
        data.totalFedHourText ||
        data.weightGainText ||
        data.heightGainText;
      if (!hasData) {
        console.log("🔬 [Recap] Anlamlı veri yok, recap kapatılıyor");
        handleClose();
        setLoading(false);
        return;
      }
      setRecapData(data);
      console.log("📊 Recap data:", JSON.stringify(data));
    } else {
      setError(result.error || "Veriler alınamadı");
    }
    setLoading(false);
  };

  const goToNext = () => {
    if (currentSlide < TOTAL_SLIDES - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const goToPrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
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
    if (locationX < SCREEN_WIDTH * 0.33) goToPrev();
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

  const slideTexts = [
    recapData.sleepText,
    buildFeedingText(recapData),
    recapData.weightGainText,
    recapData.heightGainText,
  ];

  return (
    <View
      style={[styles.container, { backgroundColor: theme.bg }]}
      {...panResponder.panHandlers}
    >
      <StatusBar barStyle="dark-content" backgroundColor={theme.bg} />

      {/* SVG arka plan */}
      {BgComp && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <BgComp width="100%" height="100%" />
        </View>
      )}

      {/* Tap zonları — özet slide'da yok (X için) */}
      {!isSummary && (
        <TouchableWithoutFeedback onPress={handleTap}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {/* Progress bar — özet slide'da yok */}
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
                        : "rgba(200, 200, 200, 0.78)",
                  },
                ]}
              />
            ))}
          </View>
        )}

        {/* ✅ Özet slide — SVG'deki X üzerine GÖRÜNMEZ tıklanabilir alan */}
        {isSummary && (
          <TouchableOpacity
            style={styles.invisibleCloseHitArea}
            onPress={handleClose}
            activeOpacity={0.7}
          />
        )}

        <View style={styles.content} pointerEvents="box-none">
          {!isSummary ? (
            <>
              <Text
                style={[
                  RecapTextStyles.slideTitle,
                  styles.titleCentered,
                  { color: theme.title },
                ]}
              >
                {babyName}
                {possessive}
                {"\n"}3 Aylık Gelişimi
              </Text>

              <View style={styles.bodyWrapper} pointerEvents="none">
                <Text style={styles.bodyText}>
                  {slideTexts[currentSlide] || "Veri yok"}
                </Text>
              </View>
            </>
          ) : (
            <SummarySlide babyName={babyName} recapData={recapData} />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const buildFeedingText = (recapData) => {
  const ml = recapData.totalFedText;
  const hour = recapData.totalFedHourText;
  if (ml && hour) {
    return `${ml}\nve\n${hour}`;
  }
  return ml || hour || "Veri yok";
};

const SummarySlide = ({ babyName, recapData }) => {
  const items = [
    recapData.sleepText,
    recapData.totalFedText,
    recapData.weightGainText,
    recapData.heightGainText,
  ].filter(Boolean);

  return (
    <View style={summaryStyles.container}>
      <Text style={[RecapTextStyles.summaryTitle, summaryStyles.title]}>
        {babyName} son 3 ayda;
      </Text>

      <View style={summaryStyles.card}>
        {items.map((text, i) => (
          <View key={i} style={summaryStyles.row}>
            <View style={summaryStyles.bulletOuter}>
              <View style={summaryStyles.bulletMiddle}>
                <View style={summaryStyles.bulletInner} />
              </View>
            </View>
            <Text style={summaryStyles.itemText}>{text}</Text>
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
  progressSegment: { flex: 1, height: 3, borderRadius: 2 },

  // ✅ Görünmez tıklanabilir alan — SVG'deki X butonunun üstünde
  // SVG'de X sağ üstte yaklaşık (right: 20, top: 16, 28x28 boyutunda)
  invisibleCloseHitArea: {
    position: "absolute",
    top: 8,
    right: 12,
    width: 60, // Daha geniş hit area, kullanıcı kolay bassın
    height: 60,
    zIndex: 10,
    // backgroundColor: 'rgba(255,0,0,0.3)', // DEBUG: kırmızı yapıp test edebilirsin
  },

  content: { flex: 1, paddingHorizontal: 24 },
  titleCentered: {
    textAlign: "center",
    marginTop: 32,
  },
  bodyWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  bodyText: {
    fontFamily: "Inter-SemiBold",
    fontSize: 22,
    lineHeight: 30,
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
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  title: {
    marginBottom: 32,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderRadius: 20,
    padding: 24,
    gap: 24,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  bulletOuter: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletMiddle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  itemText: {
    flex: 1,
    fontFamily: "Inter-Regular",
    fontSize: 18,
    lineHeight: 24,
    color: "#FFFFFF",
  },
});

export default RecapScreen;
