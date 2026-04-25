// src/screens/RecapScreen.jsx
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
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { RecapTextStyles } from "../constants/Typography";

// ✅ SVG arka planları — Figma'dan export edip assets/recap/ altına koyacaksın
import Slide1Bg from "../../assets/recap/slide1-bg.svg";
import Slide2Bg from "../../assets/recap/slide2-bg.svg";
import Slide3Bg from "../../assets/recap/slide3-bg.svg";
import Slide4Bg from "../../assets/recap/slide4-bg.svg";
import Slide5Bg from "../../assets/recap/slide5-bg.svg";
import Slide6Bg from "../../assets/recap/slide6-bg.svg";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Slide tema renkleri (arka plan + başlık)
const SLIDE_THEMES = [
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide1Bg }, // Uyku
  { bg: "#BFDDFF", title: "#1A5AC4", BgComp: Slide2Bg }, // Beslenme (ml)
  { bg: "#EAE0F5", title: "#6F5495", BgComp: Slide3Bg }, // Emzirme (saat)
  { bg: "#DCEAEB", title: "#527663", BgComp: Slide4Bg }, // Kilo
  { bg: "#FFEAE0", title: "#D16C60", BgComp: Slide5Bg }, // Boy (örnek tema — Figma'na göre değiştir)
  { bg: "#FD978B", title: "#FFFFFF", BgComp: Slide6Bg }, // Özet
];

const TOTAL_SLIDES = 6;

const RecapScreen = ({ route, navigation }) => {
  const { babyId } = route.params || {};
  const { babies, fetchQuarterlyRecap, markRecapAsShown } = useAuth();

  const baby = babies.find((b) => b.id === babyId) || babies[0];
  const babyName = baby?.name || "";

  const [currentSlide, setCurrentSlide] = useState(0);
  const [recapData, setRecapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Swipe için
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadRecap();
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

  const handleClose = async () => {
    if (baby?.id) {
      await markRecapAsShown(baby.id);
    }
    navigation.reset({
      index: 0,
      routes: [{ name: "Home" }],
    });
  };

  // Tap zonları: ekranın sol %33'ü → geri, sağ %67'si → ileri
  const handleTap = (event) => {
    const { locationX } = event.nativeEvent;
    if (locationX < SCREEN_WIDTH * 0.33) {
      goToPrev();
    } else {
      goToNext();
    }
  };

  // Swipe handler
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50) {
          goToNext();
        } else if (gestureState.dx > 50) {
          goToPrev();
        }
      },
    }),
  ).current;

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: "#FFEAE0" }]}>
        <ActivityIndicator size="large" color="#D16C60" />
      </SafeAreaView>
    );
  }

  if (error || !recapData) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: "#FFEAE0" }]}>
        <Text style={styles.errorText}>{error || "Veri bulunamadı"}</Text>
        <TouchableOpacity onPress={handleClose} style={styles.errorBtn}>
          <Text style={styles.errorBtnText}>Kapat</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const theme = SLIDE_THEMES[currentSlide];
  const BgComp = theme.BgComp;

  // Slide içerikleri
  const slideTexts = [
    recapData.sleepText, // Slide 1: Uyku
    recapData.totalFedText, // Slide 2: Beslenme ml
    recapData.totalFedHourText, // Slide 3: Emzirme saat
    recapData.weightGainText, // Slide 4: Kilo
    recapData.heightGainText, // Slide 5: Boy
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]} {...panResponder.panHandlers}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.bg} />

      {/* SVG Arka Plan */}
      <View style={StyleSheet.absoluteFill}>
        {BgComp ? <BgComp width="100%" height="100%" /> : null}
      </View>

      {/* Tap zonları (arka planın üstünde, içeriğin altında) */}
      <TouchableWithoutFeedback onPress={handleTap}>
        <View style={StyleSheet.absoluteFill} />
      </TouchableWithoutFeedback>

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {/* Progress Bar — yalnızca son slide hariç */}
        {currentSlide < TOTAL_SLIDES - 1 && (
          <View style={styles.progressContainer}>
            {Array.from({ length: TOTAL_SLIDES - 1 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressSegment,
                  {
                    backgroundColor:
                      i <= currentSlide ? "#FFFFFF" : "rgba(200, 200, 200, 0.78)",
                  },
                ]}
              />
            ))}
          </View>
        )}

        {/* Close butonu — sadece son slide */}
        {currentSlide === TOTAL_SLIDES - 1 && (
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={handleClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* İçerik */}
        <View style={styles.content} pointerEvents="box-none">
          {currentSlide < TOTAL_SLIDES - 1 ? (
            // Slide 1-5: başlık üstte, body ortada
            <>
              <Text style={[RecapTextStyles.slideTitle, { color: theme.title, marginTop: 40 }]}>
                {babyName}'nın{"\n"}3 Aylık Gelişimi
              </Text>
              <View style={styles.bodyWrapper}>
                <Text style={RecapTextStyles.slideBody}>
                  {slideTexts[currentSlide]}
                </Text>
              </View>
            </>
          ) : (
            // Slide 6: özet
            <SummarySlide babyName={babyName} recapData={recapData} />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

// ✅ Özet slide (5. resim)
const SummarySlide = ({ babyName, recapData }) => {
  const items = [
    recapData.sleepText,
    recapData.totalFedText,
    recapData.weightGainText,
    recapData.heightGainText,
  ];

  return (
    <View style={summaryStyles.container}>
      <Text style={[RecapTextStyles.summaryTitle, { marginBottom: 24 }]}>
        {babyName} son 3 ayda;
      </Text>

      <View style={summaryStyles.card}>
        {items.map((text, i) => (
          <View key={i} style={summaryStyles.row}>
            {/* Üç katmanlı yuvarlak (nested view) */}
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
  progressContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 4,
  },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 20,
    zIndex: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  bodyWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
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
    paddingTop: 60,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderRadius: 20,
    padding: 24,
    gap: 28,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  // ✅ 3 katmanlı yuvarlak — nested view
  bulletOuter: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FEADA4",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletMiddle: {
    width: 32.62,
    height: 32.62,
    borderRadius: 16.31,
    backgroundColor: "#FFD0CB",
    justifyContent: "center",
    alignItems: "center",
  },
  bulletInner: {
    width: 26.44,
    height: 26.44,
    borderRadius: 13.22,
    backgroundColor: "#FFFFFF",
  },
  itemText: {
    flex: 1,
    fontFamily: "Inter-Regular",
    fontSize: 20,
    lineHeight: 26,
    color: "#FFFFFF",
  },
});

export default RecapScreen;