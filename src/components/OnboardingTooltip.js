// components/OnboardingTooltip.js
// ✅ v16: StatusBar offset kaldırıldı, ok hizalaması düzeltildi, tab highlight fix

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

// ─── GradientText ──────────────────────────────────────────────────────────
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

// ─── OverlayWithCutout ─────────────────────────────────────────────────────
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

// ─── Arrow ─────────────────────────────────────────────────────────────────
// "top-*"    → ok tooltip'in ÜSTÜNDE → yukarı bakan üçgen (▲)
// "bottom-*" → ok tooltip'in ALTINDA → aşağı bakan üçgen (▼)
const Arrow = ({ position, offset }) => {
  const AW = scale(16);
  const AH = scale(8);

  const isTop = position.startsWith("top");
  const isLeft = position.endsWith("left");
  const isRight = position.endsWith("right");

  // Yukarı bakan: M0 12 L12 0 L24 12 Z
  // Aşağı bakan: M0 0 L24 0 L12 12 Z
  const path = isTop ? "M0 12 L12 0 L24 12 Z" : "M0 0 L24 0 L12 12 Z";

  const vPos = isTop ? { top: -AH + 1 } : { bottom: -AH + 1 };

  let hStyle;
  if (isLeft) {
    hStyle = { left: offset ?? scale(20) };
  } else if (isRight) {
    hStyle = { right: offset ?? scale(20) };
  } else {
    hStyle = { alignSelf: "center" };
  }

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

// ─── calcArrow ─────────────────────────────────────────────────────────────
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

// ─── buildAllSteps ─────────────────────────────────────────────────────────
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
  const GAP = scale(10);
  const TW = Math.round(W * 0.72);

  // Tab geometrisi — tabBar.y koordinatı onLayout'tan geliyor,
  // ekranın üst köşesine (statusBar dahil) göre hesaplanmış olmalı.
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

  const TOOLTIP_EST_H = verticalScale(155);
  const SAFE_TOP = scale(8);
  const SAFE_BOTTOM = H - scale(8);

  const tTop = (hl, placement) => {
    if (placement === "below") {
      const preferred = hl.y + hl.height + GAP;
      if (preferred + TOOLTIP_EST_H > SAFE_BOTTOM) {
        return Math.max(SAFE_TOP, hl.y - TOOLTIP_EST_H - GAP);
      }
      return preferred;
    } else {
      const preferred = hl.y - TOOLTIP_EST_H - GAP;
      if (preferred < SAFE_TOP) {
        return Math.min(SAFE_BOTTOM - TOOLTIP_EST_H, hl.y + hl.height + GAP);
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
  if (babyCard) {
    const h = mkHl(babyCard, scale(4), scale(12));
    steps.push(
      push(
        "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
        h,
        "below",
        tLeft,
        TW,
      ),
    );
  }

  // Adım 3 — + butonu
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
        tLeft,
        TW,
      ),
    );
  }

  // Adım 4 — Dots
  if (dotsArea && dotsArea.width > 0) {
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
    const h = {
      x: babyCard.x + babyCard.width / 2 - scale(22),
      y: babyCard.y + babyCard.height + scale(2),
      width: scale(44),
      height: scale(12),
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
    const BABY_H = contentSection.height * 0.5;
    const cs = { ...contentSection, height: BABY_H };
    const h = mkHl(cs, scale(4), scale(12));
    const t2 = tab(2);
    const tabHl = {
      x: t2.x + scale(4),
      y: t2.y + scale(4),
      width: t2.width - scale(8),
      height: t2.height - scale(4),
      r: scale(10),
    };
    steps.push(
      push(
        "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
        h,
        "above",
        tLeft,
        TW,
        [tabHl],
      ),
    );
  }

  // Adım 7 — Takvim tab (sağa hizalı tooltip)
  {
    const t3 = tab(3);
    const h = {
      x: t3.x + scale(4),
      y: t3.y + scale(4),
      width: t3.width - scale(8),
      height: t3.height - scale(4),
      r: scale(10),
    };
    steps.push(
      push(
        "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
        h,
        "above",
        tRight,
        TW,
      ),
    );
  }

  // Adım 8 — Bildirim ikonu
  if (notifIcon) {
    const h = mkHl(notifIcon, scale(4), scale(10));
    steps.push(
      push(
        "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
        h,
        "below",
        tLeft,
        TW,
      ),
    );
  }

  return steps;
};

// ─── Main Component ───────────────────────────────────────────────────────────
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
