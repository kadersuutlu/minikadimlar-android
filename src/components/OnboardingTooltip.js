// components/OnboardingTooltip.js
// ✅ v17: Highlight kayma sorunu düzeltildi
//   - fixHeader kaldırıldı (measureInWindow zaten mutlak koordinat döndürür)
//   - TOOLTIP_EST_H artırıldı (tooltip elementlerin üstüne binmiyordu)
//   - tabBar y hesabı doğrudan measureInWindow'dan alınıyor

import React, { useState, useEffect, useCallback, useRef } from "react";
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
import { scale, verticalScale, moderateScale } from "../utils/responsive";

const HOME_TOOLTIP_KEY = "homeTooltipCompleted";

const ARROW_POSITION = {
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_CENTER: "bottom-center",
  BOTTOM_RIGHT: "bottom-right",
};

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

const OverlayWithCutout = ({ highlights, screenWidth, screenHeight }) => (
  <Svg
    width={screenWidth}
    height={screenHeight}
    style={StyleSheet.absoluteFill}
  >
    <Defs>
      <Mask id="cutoutMask">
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
      mask="url(#cutoutMask)"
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

const Arrow = ({ position, offset }) => {
  const AW = scale(16);
  const AH = scale(8);
  const isTop = position.startsWith("top");
  const isLeft = position.endsWith("left");
  const isRight = position.endsWith("right");
  const path = isTop ? "M0 12 L12 0 L24 12 Z" : "M0 0 L24 0 L12 12 Z";
  const vPos = isTop ? { top: -AH + 1 } : { bottom: -AH + 1 };
  let hStyle;
  if (isLeft) hStyle = { left: offset ?? scale(20) };
  else if (isRight) hStyle = { right: offset ?? scale(20) };
  else hStyle = { alignSelf: "center" };
  const gradId = `ag_${position.replace(/-/g, "_")}`;
  return (
    <View style={[styles.arrowWrap, vPos, hStyle]}>
      <Svg width={AW} height={AH} viewBox="0 0 24 12">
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

const calcArrow = (hl, placement, tooltipLeft, TW) => {
  const hlCx = hl.x + hl.width / 2;
  const rel = hlCx - tooltipLeft;
  const ARROW_W = scale(16);
  const ARROW_H = ARROW_W / 2;
  const MIN_OFF = scale(12);
  const MAX_OFF = TW - scale(28);
  let hPos, offset;
  if (rel <= TW * 0.3) {
    hPos = "left";
    offset = Math.min(Math.max(rel - ARROW_H, MIN_OFF), MAX_OFF);
  } else if (rel >= TW * 0.7) {
    hPos = "right";
    offset = Math.min(Math.max(TW - rel - ARROW_H, MIN_OFF), MAX_OFF);
  } else {
    hPos = "center";
    offset = null;
  }
  const vPos = placement === "below" ? "top" : "bottom";
  return { arrow: `${vPos}-${hPos}`, arrowOffset: offset };
};

const buildAllSteps = (layout, W, H) => {
  const {
    profileArea,
    babyCard,
    activitySection,
    contentSection,
    tabBar,
    notifIcon,
    addBtn,
    dotsArea,
  } = layout;

  if (!profileArea || !activitySection) return [];

  const PAD = scale(16);
  const GAP = scale(12);
  const TW = Math.round(W * 0.72);

  // ✅ FIX v17: tabBar koordinatı layout'tan geliyor — HomeScreen'de measureInWindow ile ölçülüyor
  const tabCount = 4;
  const tabW = tabBar ? tabBar.width / tabCount : W / tabCount;
  const tabX = tabBar ? tabBar.x : 0;
  const tabY = tabBar ? tabBar.y : H - verticalScale(56);
  const tabHVal = tabBar ? tabBar.height : verticalScale(56);

  const tab = (i) => ({
    x: tabX + tabW * i,
    y: tabY,
    width: tabW,
    height: tabHVal,
  });

  const tLeft = PAD;
  const tRight = W - PAD - TW;

  const mkHl = (m, pad, r) => ({
    x: m.x - pad,
    y: m.y - pad,
    width: m.width + pad * 2,
    height: m.height + pad * 2,
    r,
  });

  // ✅ FIX v17: TOOLTIP_EST_H artırıldı — daha iyi yerleşim
  const TOOLTIP_EST_H = verticalScale(180);
  const SAFE_TOP = scale(60);
  const SAFE_BOTTOM = H - scale(8);

  const tTop = (hl, placement) => {
    const ARROW_H = scale(8);
    if (placement === "below") {
      // Tooltip highlight'ın altında — ok yukarı bakıyor
      const preferred = hl.y + hl.height + GAP + ARROW_H;
      if (preferred + TOOLTIP_EST_H > SAFE_BOTTOM) {
        // Ekrana sığmıyor, yukarıya al
        return Math.max(SAFE_TOP, hl.y - TOOLTIP_EST_H - GAP - ARROW_H);
      }
      return preferred;
    } else {
      // Tooltip highlight'ın üstünde — ok aşağı bakıyor
      const preferred = hl.y - TOOLTIP_EST_H - GAP - ARROW_H;
      if (preferred < SAFE_TOP) {
        // Ekrana sığmıyor, aşağıya al
        return Math.min(
          SAFE_BOTTOM - TOOLTIP_EST_H,
          hl.y + hl.height + GAP + ARROW_H,
        );
      }
      return preferred;
    }
  };

  const push = (
    text,
    hl,
    placement,
    tooltipLeft,
    tooltipWidth,
    extraHls = [],
  ) => {
    const { arrow, arrowOffset } = calcArrow(
      hl,
      placement,
      tooltipLeft,
      tooltipWidth,
    );
    return {
      text,
      highlights: [hl, ...extraHls].filter(Boolean),
      arrow,
      arrowOffset,
      tooltipTop: tTop(hl, placement),
      tooltipLeft,
      tooltipWidth,
    };
  };

  const steps = [];

  // Adım 1 — Profil
  if (profileArea) {
    const h = mkHl(profileArea, scale(4), scale(8));
    steps.push(
      push(
        "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
        h,
        "below",
        tLeft,
        TW,
      ),
    );
  }

  // Adım 2 — Bebek kartı
  // ✅ FIX: padding 4 → 8, tüm taraflarda eşit boşluk
  if (babyCard) {
    const PAD_CARD = scale(8);
    const h = {
      x: babyCard.x - PAD_CARD,
      y: babyCard.y - PAD_CARD,
      width: babyCard.width + PAD_CARD * 2,
      height: babyCard.height + PAD_CARD * 2,
      r: scale(16),
    };
    steps.push(
      push(
        "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
        h,
        "below",
        Math.max(PAD, W / 2 - TW / 2),
        TW,
      ),
    );
  }

  // Adım 3 — + butonu
  // ✅ FIX: + butonu sağda olduğu için tooltip sağa hizalanıyor (tRight)
  const addBtnSrc =
    addBtn && addBtn.width > 0
      ? addBtn
      : babyCard
        ? {
            x: babyCard.x + babyCard.width - scale(36) - scale(14),
            y: babyCard.y + babyCard.height - scale(36) - scale(14),
            width: scale(36),
            height: scale(36),
          }
        : null;
  if (addBtnSrc) {
    const h = mkHl(addBtnSrc, scale(4), scale(22));
    steps.push(
      push(
        "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
        h,
        "below",
        tRight,
        TW,
      ),
    );
  }

  // Adım 4 — Dots
  // dotsArea varsa (birden fazla bebek): gerçek koordinat kullan
  // tek bebek varsa: babyCard'ın hemen altında ortalanmış küçük highlight
  if (dotsArea && dotsArea.width > 0 && dotsArea.height > 0) {
    const h = {
      x: dotsArea.x + dotsArea.width / 2 - scale(22),
      y: dotsArea.y - scale(4),
      width: scale(44),
      height: dotsArea.height + scale(8),
      r: scale(6),
    };
    steps.push(
      push(
        "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
        h,
        "below",
        tLeft,
        TW,
      ),
    );
  } else if (babyCard) {
    // Tek bebek: babyCard'ın hemen altında ortalanmış dots highlight
    // babyCard.y + babyCard.height = kartın alt kenarı
    // +scale(6) = karttan küçük boşluk
    const dotY = babyCard.y + babyCard.height - scale(24);
    // ✅ FIX: dots ekranın tam ortasında (W/2 - genişlik/2)
    const dotCenterX = W / 2 - scale(20);
    const h = {
      x: dotCenterX,
      y: dotY,
      width: scale(40),
      height: scale(8),
      r: scale(4),
    };
    // dots ekran ortasında → tooltip ortaya hizalı
    const tCenter = Math.max(PAD, W / 2 - TW / 2);
    const step4 = push(
      "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
      h,
      "below",
      tCenter,
      TW,
    );
    steps.push(step4);
  }

  // Adım 5 — Aktiviteler + Bebeğim tab
  if (activitySection) {
    const h = mkHl(activitySection, scale(4), scale(10));
    const t1 = tab(1);
    const tabHl = {
      x: t1.x + scale(4),
      y: t1.y + scale(4),
      width: t1.width - scale(8),
      height: t1.height - scale(4),
      r: scale(10),
    };
    steps.push(
      push(
        "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
        h,
        "below",
        tLeft,
        TW,
        [tabHl],
      ),
    );
  }

  // Adım 6 — İçerikler + İçerikler tab
  if (contentSection) {
    // highlight: contentSection'ın tamamını al (her iki başlık dahil)
    const BABY_H = contentSection.height * 0.75;
    const cs = {
      ...contentSection,
      height: BABY_H,
      y: contentSection.y - verticalScale(40),
    };
    const h = mkHl(cs, scale(4), scale(12));
    const t2 = tab(2);
    const tabHl = {
      x: t2.x + scale(4),
      y: t2.y + scale(4),
      width: t2.width - scale(8),
      height: t2.height - scale(4),
      r: scale(10),
    };
    // ✅ FIX: tooltip'i manuel olarak yukarı çek
    const step6 = push(
      "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
      h,
      "above",
      tLeft,
      TW,
      [tabHl],
    );
    steps.push({ ...step6, tooltipTop: step6.tooltipTop - verticalScale(20) });
  }

  // Adım 7 — Takvim tab
  {
    const t3 = tab(3);
    const h = {
      x: t3.x + scale(4),
      y: t3.y + scale(4),
      width: t3.width - scale(8),
      height: t3.height - scale(4),
      r: scale(10),
    };
    const step7 = push(
      "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
      h,
      "above",
      tRight,
      TW,
    );
    steps.push({ ...step7, tooltipTop: step7.tooltipTop - verticalScale(40) });
  }

  // Adım 8 — Bildirim ikonu
  if (notifIcon) {
    const h = mkHl(notifIcon, scale(4), scale(10));
    // notifIcon sağda → tooltip sağa hizalı
    const step8 = push(
      "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
      h,
      "below",
      tRight,
      TW,
    );
    steps.push(step8);
  }

  return steps;
};

const OnboardingTooltip = ({
  visible,
  onComplete,
  onStepChange,
  layout = {},
}) => {
  const { width: W, height: H } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const steps = React.useMemo(
    () => buildAllSteps(layout, W, H),
    [layout, W, H],
  );
  const total = steps.length;
  const current = steps[step] ?? null;
  const isLast = step >= total - 1;

  useEffect(() => {
    if (visible && total > 0) {
      setStep(0);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, total]);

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
      }).start(async () => {
        await onStepChange?.();
        setStep((s) => s + 1);
        fadeIn();
      });
    }
  }, [isLast, fadeAnim, fadeIn, onComplete, onStepChange]);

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
              top: current.tooltipTop,
              left: current.tooltipLeft,
              width: current.tooltipWidth,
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
                testID={
                  isLast ? "onboarding_done_button" : `onboarding_next_button_${step + 1}`
                }
                accessibilityLabel={
                  isLast ? "onboarding_done_button" : `onboarding_next_button_${step + 1}`
                }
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
