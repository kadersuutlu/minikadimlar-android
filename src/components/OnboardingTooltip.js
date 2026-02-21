// components/OnboardingTooltip.js
// ✅ v8: Tooltip yüksekliği onLayout ile gerçek zamanlı ölçülüyor
// estH tahmini yok — tooltip her zaman highlight'a tam yapışık konumlanır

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
import { scale, moderateScale } from "../utils/responsive";

const HOME_TOOLTIP_KEY = "homeTooltipCompleted";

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
  const path = isTop ? "M12 0L24 12H0L12 0Z" : "M12 12L0 0H24L12 12Z";
  const vPos = isTop ? { top: -H } : isBottom ? { bottom: -H } : null;
  if (!vPos) return null;
  const gradId = `ag_${position}`;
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

// ─── hl helper ────────────────────────────────────────────────────────────────
const makeHl = (m, pad = 4, r = scale(10)) =>
  m
    ? {
        x: m.x - pad,
        y: m.y - pad,
        width: m.width + pad * 2,
        height: m.height + pad * 2,
        r,
      }
    : null;

// ─── STEP DEFINITIONS ─────────────────────────────────────────────────────────
const STEP_DEFS = [
  {
    key: "profileArea",
    text: "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
    arrow: ARROW_POSITION.TOP_LEFT,
    arrowOffset: scale(32),
    placement: "below",
    hlPad: 4,
    hlR: scale(8),
  },
  {
    key: "babyCard",
    text: "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
    arrow: ARROW_POSITION.TOP_CENTER,
    arrowOffset: null,
    placement: "below",
    hlPad: 4,
    hlR: scale(12),
  },
  {
    key: "addBtn",
    text: "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
    arrow: ARROW_POSITION.TOP_RIGHT,
    arrowOffset: scale(28),
    placement: "below",
    hlPad: 6,
    hlR: scale(20),
  },
  {
    key: "dots",
    text: "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
    arrow: ARROW_POSITION.TOP_CENTER,
    arrowOffset: null,
    placement: "below",
    hlPad: 0,
    hlR: scale(7),
  },
  {
    key: "activitySection",
    text: "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
    arrow: ARROW_POSITION.TOP_CENTER,
    arrowOffset: null,
    placement: "below",
    hlPad: 4,
    hlR: scale(8),
  },
  {
    key: "contentSection",
    text: "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
    arrow: ARROW_POSITION.BOTTOM_CENTER,
    arrowOffset: null,
    placement: "above",
    hlPad: 4,
    hlR: scale(12),
  },
  {
    key: "tabCalendar",
    text: "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
    arrow: ARROW_POSITION.BOTTOM_RIGHT,
    arrowOffset: scale(32),
    placement: "above",
    hlPad: 4,
    hlR: scale(8),
  },
  {
    key: "notifIcon",
    text: "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
    arrow: ARROW_POSITION.TOP_RIGHT,
    arrowOffset: scale(16),
    placement: "below",
    hlPad: 6,
    hlR: scale(8),
  },
];

// ─── buildHighlights: highlight + meta bilgisi döner, top HENÜz hesaplanmaz ──
const buildHighlights = (stepIdx, layout, W, H) => {
  const {
    profileArea,
    babyCard,
    activitySection,
    contentSection,
    tabBar,
    notifIcon,
  } = layout;
  if (!profileArea || !activitySection) return null;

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

  const BTN = scale(36),
    BTN_PAD = scale(16);
  const addBtnM = babyCard
    ? {
        x: babyCard.x + babyCard.width - BTN - BTN_PAD,
        y: babyCard.y + babyCard.height - BTN - BTN_PAD,
        width: BTN,
        height: BTN,
      }
    : null;

  const dotsMeasure = babyCard
    ? {
        x: babyCard.x + babyCard.width / 2 - scale(30),
        y: babyCard.y + babyCard.height + scale(2),
        width: scale(60),
        height: scale(14),
      }
    : null;

  const def = STEP_DEFS[stepIdx];
  if (!def) return null;

  const measureMap = {
    profileArea,
    babyCard,
    addBtn: addBtnM,
    dots: dotsMeasure,
    activitySection,
    contentSection,
    tabCalendar: tab(3),
    notifIcon,
  };

  const m = measureMap[def.key];
  if (!m) return null;

  const hlM =
    def.key === "dots"
      ? { ...dotsMeasure, r: scale(7) }
      : makeHl(m, def.hlPad, def.hlR);
  if (!hlM) return null;

  let extraHl = null;
  if (def.key === "activitySection") extraHl = makeHl(tab(1), 4, scale(8));
  if (def.key === "contentSection") extraHl = makeHl(tab(2), 4, scale(8));

  return {
    hlM, // ana highlight
    highlights: extraHl ? [hlM, extraHl] : [hlM],
    def,
  };
};

// ─── tooltipLeft: yatay konum hesabı ─────────────────────────────────────────
const calcLeft = (hlM, screenW) => {
  const PAD = scale(14);
  const W = screenW - PAD * 2;
  let left = hlM.x + hlM.width / 2 - W / 2;
  left = Math.max(PAD, Math.min(left, screenW - PAD - W));
  return { left, width: W };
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
  const [fadeAnim] = useState(new Animated.Value(0));
  // Gerçek tooltip yüksekliği — onLayout ile doldurulur
  const [tooltipHeight, setTooltipHeight] = useState(0);
  const GAP = scale(12);

  const builtData = buildHighlights(step, layout, W, H);

  // ── Tooltip dikey konumu: gerçek yüksekliğe göre ────────────────────────
  // tooltipHeight > 0 olduğunda doğru konuma geçer; 0 iken opacity:0 ile gizlenir
  const calcTop = () => {
    if (!builtData || tooltipHeight === 0) return 0;
    const { hlM, def } = builtData;
    if (def.placement === "below") {
      let top = hlM.y + hlM.height + GAP;
      // Ekran dışına taşarsa üste al
      if (top + tooltipHeight > H - scale(20))
        top = hlM.y - tooltipHeight - GAP;
      if (top < scale(8)) top = hlM.y + hlM.height + GAP;
      return top;
    } else {
      // above
      let top = hlM.y - tooltipHeight - GAP;
      if (top < scale(8)) top = hlM.y + hlM.height + GAP;
      return top;
    }
  };

  const tooltipTop = calcTop();
  const posStyle = builtData
    ? calcLeft(builtData.hlM, W)
    : { left: 0, width: W - scale(28) };

  // Adım veya layout değişince tooltip yüksekliğini sıfırla (yeniden ölçülsün)
  useEffect(() => {
    setTooltipHeight(0);
  }, [step, layout]);

  const total = (() => {
    let c = 0;
    for (let i = 0; i < STEP_DEFS.length; i++) {
      if (buildHighlights(i, layout, W, H)) c++;
    }
    return c;
  })();

  const isLast = step >= total - 1;

  useEffect(() => {
    if (visible && total > 0) {
      setStep(0);
      setTooltipHeight(0);
      fadeAnim.setValue(0);
    }
  }, [visible, total > 0]);

  // tooltipHeight ölçülünce fade in yap
  useEffect(() => {
    if (tooltipHeight > 0 && visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [tooltipHeight, visible]);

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
        setTooltipHeight(0); // yeni adımda yeniden ölç
        setStep((s) => s + 1);
        await onStepChange?.();
        // fade in useEffect tooltipHeight>0 olunca tetiklenecek
      });
    }
  }, [isLast, fadeAnim, onComplete, onStepChange]);

  if (!visible || !builtData || total === 0) return null;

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
          highlights={builtData.highlights}
          screenWidth={W}
          screenHeight={H}
        />

        <Animated.View
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) setTooltipHeight(h);
          }}
          style={[
            styles.tooltip,
            {
              top: tooltipTop,
              left: posStyle.left,
              width: posStyle.width,
              // tooltipHeight 0 iken görünmez — konumlanmadan flash olmaz
              opacity: tooltipHeight === 0 ? 0 : fadeAnim,
            },
          ]}
        >
          <LinearGradient
            colors={palette.gradients.gradient1}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <Arrow
              position={builtData.def.arrow}
              offset={builtData.def.arrowOffset}
            />
            <Text style={styles.text}>{builtData.def.text}</Text>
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
