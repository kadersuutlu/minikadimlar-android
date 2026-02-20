// components/OnboardingTooltip.js
// ✅ v3: onLayout tabanlı pozisyonlama — measureInWindow kayması yok
// Her highlight bileşeni kendi onLayout pozisyonunu dışarı bildiriyor.
// 8 adımın tamamı gösteriliyor; dotsContainer tek bebekte de çalışıyor.

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  useWindowDimensions,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Mask,
} from "react-native-svg";
import { StatusBar } from "expo-status-bar";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";
import { scale, moderateScale } from "../utils/responsive";

// ─── Key ─────────────────────────────────────────────────────────────────────
const HOME_TOOLTIP_KEY = "homeTooltipCompleted";

// ─── Arrow positions ─────────────────────────────────────────────────────────
const ARROW_POSITION = {
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_CENTER: "bottom-center",
  BOTTOM_RIGHT: "bottom-right",
};

// ─── GradientText ─────────────────────────────────────────────────────────────
const GradientText = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: "transparent" }]}>{text}</Text>
    }
  >
    <LinearGradient
      colors={palette.gradients.gradient1}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
    >
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

// ─── SVG Overlay ─────────────────────────────────────────────────────────────
const OverlayWithCutout = ({ highlights, screenWidth, screenHeight }) => (
  <Svg
    width={screenWidth}
    height={screenHeight}
    style={StyleSheet.absoluteFill}
  >
    <Defs>
      <Mask id="mask">
        <Rect
          x="0"
          y="0"
          width={screenWidth}
          height={screenHeight}
          fill="white"
        />
        {highlights.filter(Boolean).map((h, i) => (
          <Rect
            key={i}
            x={h.x}
            y={h.y}
            width={h.width}
            height={h.height}
            rx={h.r}
            ry={h.r}
            fill="black"
          />
        ))}
      </Mask>
    </Defs>
    <Rect
      x="0"
      y="0"
      width={screenWidth}
      height={screenHeight}
      fill="rgba(0,0,0,0.76)"
      mask="url(#mask)"
    />
    {highlights.filter(Boolean).map((h, i) => (
      <Rect
        key={i}
        x={h.x}
        y={h.y}
        width={h.width}
        height={h.height}
        rx={h.r}
        ry={h.r}
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2"
      />
    ))}
  </Svg>
);

// ─── Arrow ────────────────────────────────────────────────────────────────────
const Arrow = ({ position, offset }) => {
  const W = scale(16),
    H = scale(8);
  const isTop = position.includes("top");
  const isBottom = position.includes("bottom");
  const hStyle = position.includes("left")
    ? { left: offset ?? scale(36) }
    : position.includes("right")
      ? { right: offset ?? scale(36) }
      : { alignSelf: "center" };

  const gradId = `ag${position}`;
  const path = isTop ? "M12 0L24 12H0L12 0Z" : "M12 12L0 0H24L12 12Z";
  const vPos = isTop ? { top: -H } : isBottom ? { bottom: -H } : null;
  if (!vPos) return null;

  return (
    <View style={[styles.arrowWrap, vPos, hStyle]}>
      <Svg width={W} height={H} viewBox="0 0 24 12">
        <Defs>
          <SvgLinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={palette.gradients.gradient1[0]} />
            <Stop offset="100%" stopColor={palette.gradients.gradient1[1]} />
          </SvgLinearGradient>
        </Defs>
        <Path d={path} fill={`url(#${gradId})`} />
      </Svg>
    </View>
  );
};

// ─── Tooltip position calculator ──────────────────────────────────────────────
// Verilen highlight'ın altına veya üstüne tooltip koy.
// Ekran sınırlarına clamp uygula.
const calcTooltip = ({
  hl,
  screenW,
  screenH,
  placement = "below",
  estH = 130,
}) => {
  const PAD = scale(14);
  const W = screenW - PAD * 2;

  let top =
    placement === "below"
      ? hl.y + hl.height + scale(10)
      : hl.y - estH - scale(10);

  // Taşma kontrolleri
  if (top + estH > screenH - scale(16)) top = hl.y - estH - scale(10);
  if (top < scale(8)) top = hl.y + hl.height + scale(10);

  // Ortala — sınırla
  let left = hl.x + hl.width / 2 - W / 2;
  left = Math.max(PAD, Math.min(left, screenW - PAD - W));

  return { top, left, width: W };
};

// ─── Main Component ───────────────────────────────────────────────────────────
/**
 * Props:
 *   visible      {boolean}
 *   onComplete   {() => void}
 *   layout       {object}  — HomeScreen'den gelen onLayout pozisyonları
 *     .profileArea     {x,y,w,h}
 *     .babyCard        {x,y,w,h}
 *     .activitySection {x,y,w,h}
 *     .contentSection  {x,y,w,h}
 *     .tabBar          {x,y,w,h}   — TabBar'ın tamamı
 *     .notifIcon       {x,y,w,h}
 */
const OnboardingTooltip = ({ visible, onComplete, layout = {} }) => {
  const { width: W, height: H } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  // ── Adım listesini layout'tan oluştur ────────────────────────────────────
  const steps = React.useMemo(() => {
    const {
      profileArea,
      babyCard,
      activitySection,
      contentSection,
      tabBar,
      notifIcon,
    } = layout;

    if (!profileArea || !activitySection) return [];

    // Yardımcı
    const hl = (m, pad = 4, r = scale(10)) =>
      m
        ? {
            x: m.x - pad,
            y: m.y - pad,
            width: m.width + pad * 2,
            height: m.height + pad * 2,
            r,
          }
        : null;

    const tp = (highlight, placement = "below") =>
      calcTooltip({ hl: highlight, screenW: W, screenH: H, placement });

    // Tab bar buton genişlikleri (tabBar.width / 4)
    const tabW = tabBar ? tabBar.width / 4 : W / 4;
    const tabX = tabBar ? tabBar.x : 0;
    const tabY = tabBar ? tabBar.y : H - scale(52);
    const tabH = tabBar ? tabBar.height : scale(52);

    const tab = (idx) => ({
      x: tabX + tabW * idx,
      y: tabY,
      width: tabW,
      height: tabH,
    });

    // addBabyButton: babyCard sağ alt köşesi
    const BTN = scale(36);
    const BTN_PAD = scale(16);
    const addBtn = babyCard
      ? {
          x: babyCard.x + babyCard.width - BTN - BTN_PAD,
          y: babyCard.y + babyCard.height - BTN - BTN_PAD,
          width: BTN,
          height: BTN,
        }
      : null;

    const list = [];

    // 1 – Profil
    if (profileArea) {
      const h = hl(profileArea, 4, scale(8));
      list.push({
        text: "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
        highlights: [h],
        arrow: ARROW_POSITION.TOP_LEFT,
        arrowOffset: scale(32),
        tooltip: tp(h, "below"),
      });
    }

    // 2 – Bebek kartı
    if (babyCard) {
      const h = hl(babyCard, 4, scale(12));
      list.push({
        text: "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
        highlights: [h],
        arrow: ARROW_POSITION.TOP_CENTER,
        tooltip: tp(h, "below"),
      });
    }

    // 3 – Bebek ekle butonu
    if (addBtn) {
      const h = hl(addBtn, 6, scale(20));
      list.push({
        text: "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
        highlights: [h],
        arrow: ARROW_POSITION.TOP_RIGHT,
        arrowOffset: scale(28),
        tooltip: tp(h, "below"),
      });
    }

    // 4 – Bebek geçiş noktaları (dots)
    // Tek bebekte dots render olmaz — dots alanı yerine babyCard altını kullan
    if (babyCard) {
      const dotsH = {
        x: babyCard.x + babyCard.width / 2 - scale(30),
        y: babyCard.y + babyCard.height + scale(2),
        width: scale(60),
        height: scale(14),
        r: scale(7),
      };
      list.push({
        text: "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
        highlights: [dotsH],
        arrow: ARROW_POSITION.TOP_CENTER,
        tooltip: tp(dotsH, "below"),
      });
    }

    // 5 – Günlük aktiviteler + Bebeğim tab
    if (activitySection) {
      const h = hl(activitySection, 4, scale(8));
      const tabBaby = hl(tab(1), 4, scale(8));
      list.push({
        text: "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
        highlights: [h, tabBaby],
        arrow: ARROW_POSITION.TOP_CENTER,
        tooltip: tp(h, "below"),
      });
    }

    // 6 – İçerikler bölümü + İçerikler tab
    if (contentSection) {
      const h = hl(contentSection, 4, scale(12));
      const tabSaved = hl(tab(2), 4, scale(8));
      list.push({
        text: "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
        highlights: [h, tabSaved],
        arrow: ARROW_POSITION.BOTTOM_CENTER,
        tooltip: tp(h, "above"),
      });
    }

    // 7 – Takvim tab
    {
      const h = hl(tab(3), 4, scale(8));
      list.push({
        text: "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
        highlights: [h],
        arrow: ARROW_POSITION.BOTTOM_RIGHT,
        arrowOffset: scale(32),
        tooltip: tp(h, "above"),
      });
    }

    // 8 – Bildirim ikonu
    if (notifIcon) {
      const h = hl(notifIcon, 6, scale(8));
      list.push({
        text: "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
        highlights: [h],
        arrow: ARROW_POSITION.TOP_RIGHT,
        arrowOffset: scale(16),
        tooltip: tp(h, "below"),
      });
    }

    return list;
  }, [layout, W, H]);

  const total = steps.length;
  const current = steps[step] ?? null;
  const isLast = step === total - 1;

  // ── Animasyon ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (visible && steps.length > 0) {
      setStep(0);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, steps.length]);

  const fadeIn = useCallback(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleNext = useCallback(async () => {
    if (isLast) {
      await AsyncStorage.setItem(HOME_TOOLTIP_KEY, "true");
      onComplete?.();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }).start(() => {
        setStep((s) => s + 1);
        fadeIn();
      });
    }
  }, [isLast, fadeAnim, fadeIn, onComplete]);

  if (!visible || !current || total === 0) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <StatusBar style="light" />

      <View style={styles.root}>
        <OverlayWithCutout
          highlights={current.highlights}
          screenWidth={W}
          screenHeight={H}
        />

        <Animated.View
          style={[
            styles.tooltip,
            {
              top: current.tooltip.top,
              left: current.tooltip.left,
              width: current.tooltip.width,
              opacity: fadeAnim,
            },
          ]}
        >
          <LinearGradient
            colors={palette.gradients.gradient1}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <Arrow position={current.arrow} offset={current.arrowOffset} />

            <Text style={styles.text}>{current.text}</Text>

            <View style={styles.footer}>
              <View style={styles.counter}>
                <Text style={styles.cCurrent}>{step + 1}</Text>
                <Text style={styles.cSep}>/</Text>
                <Text style={styles.cTotal}>{total}</Text>
              </View>
              <TouchableOpacity
                style={styles.btn}
                onPress={handleNext}
                activeOpacity={0.8}
              >
                <GradientText
                  text={isLast ? "Bitti" : "İleri"}
                  style={styles.btnText}
                />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ─── Exports ─────────────────────────────────────────────────────────────────
export const checkOnboardingStatus = async () => {
  try {
    const v = await AsyncStorage.getItem(HOME_TOOLTIP_KEY);
    return v !== "true";
  } catch {
    return true;
  }
};

export const resetOnboarding = async () => {
  try {
    await AsyncStorage.removeItem(HOME_TOOLTIP_KEY);
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
};

export { ARROW_POSITION };
export default OnboardingTooltip;

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  arrowWrap: { position: "absolute" },
  tooltip: { position: "absolute" },
  gradient: {
    borderRadius: scale(16),
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.lg,
    paddingBottom: VerticalSpacing.md,
  },
  text: {
    ...TextStyles.bodyMediumRegular,
    color: palette.white,
    marginBottom: VerticalSpacing.md,
    lineHeight: moderateScale(22),
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counter: { flexDirection: "row", alignItems: "center" },
  cCurrent: { ...TextStyles.bodyMediumRegular, color: "#EDEDED" },
  cSep: { ...TextStyles.bodyMediumRegular, color: "rgba(237,237,237,0.6)" },
  cTotal: { ...TextStyles.bodyMediumRegular, color: "rgba(237,237,237,0.6)" },
  btn: {
    backgroundColor: palette.white,
    borderRadius: scale(6),
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.xs,
  },
  btnText: { ...TextStyles.bodyMediumMedium },
});
