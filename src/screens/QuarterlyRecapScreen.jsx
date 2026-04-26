// src/screens/RecapScreen.jsx (veya QuarterlyRecapScreen.jsx — App.js'teki import'a göre)
// ✅ Başlık ortalandı (Figma tasarımına uygun)
// ✅ Body text dikey ortalandı + boyut/lineHeight uyumlu
// ✅ Slide 6 SVG'siz (içinde X olduğu için)
// ✅ Türkçe ek mantığı korundu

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
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { RecapTextStyles } from "../constants/Typography";

import Slide1Bg from "../../assets/recap/slide1-bg.svg";
import Slide2Bg from "../../assets/recap/slide2-bg.svg";
import Slide3Bg from "../../assets/recap/slide3-bg.svg";
import Slide4Bg from "../../assets/recap/slide4-bg.svg";
import Slide5Bg from "../../assets/recap/slide5-bg.svg";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const SLIDE_THEMES = [
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide1Bg },
  { bg: "#BFDDFF", title: "#1A5AC4", BgComp: Slide2Bg },
  { bg: "#EAE0F5", title: "#6F5495", BgComp: Slide3Bg },
  { bg: "#DCEAEB", title: "#527663", BgComp: Slide4Bg },
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide5Bg },
  { bg: "#FD978B", title: "#FFFFFF", BgComp: null },
];

const TOTAL_SLIDES = 6;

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
      setRecapData(result.data);
      console.log("📊 Recap data:", JSON.stringify(result.data));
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

  const slideTexts = [
    recapData.sleepText,
    recapData.totalFedText,
    recapData.totalFedHourText,
    recapData.weightGainText,
    recapData.heightGainText,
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

      <TouchableWithoutFeedback onPress={handleTap}>
        <View style={StyleSheet.absoluteFill} />
      </TouchableWithoutFeedback>

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {currentSlide < TOTAL_SLIDES - 1 && (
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

        {currentSlide === TOTAL_SLIDES - 1 && (
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={handleClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        <View style={styles.content} pointerEvents="box-none">
          {currentSlide < TOTAL_SLIDES - 1 ? (
            <>
              {/* ✅ Başlık ORTALANMIŞ — Figma'daki gibi */}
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

              {/* ✅ Body text — SVG'deki blob'un merkezine denk gelecek */}
              <View style={styles.bodyWrapper} pointerEvents="none">
                <Text style={styles.bodyText}>
                  {slideTexts[currentSlide] || "Veri yok"}
                </Text>
              </View>
            </>
          ) : (
            <SummarySlide
              babyName={babyName}
              possessive={possessive}
              recapData={recapData}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const SummarySlide = ({ babyName, possessive, recapData }) => {
  const items = [
    recapData.sleepText,
    recapData.totalFedText,
    recapData.weightGainText,
    recapData.heightGainText,
  ].filter(Boolean);

  return (
    <View style={summaryStyles.container}>
      <Text style={[RecapTextStyles.summaryTitle, { marginBottom: 24 }]}>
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
  closeBtn: { position: "absolute", top: 16, right: 20, zIndex: 10 },
  content: { flex: 1, paddingHorizontal: 24 },

  // ✅ Başlık ortalanmış, üst boşluk artırıldı
  titleCentered: {
    textAlign: "center",
    marginTop: 32,
  },

  // ✅ Body wrapper — ekranın dikey ortasının biraz üstünde
  // Figma'da text "Toplam 45 gün uyuyarak geçirdi" blob'un üst-orta kısmında
  bodyWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    // Body'i biraz yukarı çek (ay-bebek görselinin üstünde kalsın)
    marginTop: -SCREEN_HEIGHT * 0.05,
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
  container: { flex: 1, paddingTop: 60 },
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
