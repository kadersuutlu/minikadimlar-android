// components/OnboardingTooltip.js
// ✅ v11: addBtnM ve dots highlight kayması düzeltildi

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

// ─── buildAllSteps ─────────────────────────────────────────────────────────────
const buildAllSteps = (layout, W, H) => {
  const {
    profileArea,
    babyCard,
    activitySection,
    contentSection,
    tabBar,
    notifIcon,
    // FIX: addBtn ve dotsArea doğrudan layout'tan alınıyor
    // HomeScreen'de bu iki öğenin measure'ını da iletmen gerekiyor
    addBtn, // + butonunun onLayout/measure değeri {x, y, width, height}
    dotsArea, // dots container'ının measure değeri {x, y, width, height}
  } = layout;

  if (!profileArea || !activitySection) return [];

  const PAD = scale(14);
  const TW = W - PAD * 2;
  const GAP = scale(12);
  const EST_H = 180;

  const tabW = tabBar ? tabBar.width / 4 : W / 4;
  const tabX = tabBar ? tabBar.x : 0;
  const tabY = tabBar ? tabBar.y : H - scale(52);
  const tab = (i) => ({
    x: tabX + tabW * i,
    y: tabY,
    width: tabW,
    height: H - tabY,
  });

  // tooltip left: highlight merkezinde, ekran sınırlarına saygılı
  const left = (hl) => {
    let l = hl.x + hl.width / 2 - TW / 2;
    return Math.max(PAD, Math.min(l, W - PAD - TW));
  };

  // tooltip top: placement + sınır kontrolü
  const top = (hl, placement) => {
    if (placement === "below") {
      const t = hl.y + hl.height + GAP;
      if (t + EST_H > H - scale(20)) return hl.y - EST_H - GAP;
      return t;
    } else {
      const t = hl.y - EST_H - GAP;
      if (t < scale(8)) return hl.y + hl.height + GAP;
      return t;
    }
  };

  const steps = [];

  // Adım 1 — Profil
  if (profileArea) {
    const hl = makeHl(profileArea, 4, scale(8));
    steps.push({
      text: "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.TOP_LEFT,
      arrowOffset: scale(32),
      tooltipTop: top(hl, "below"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 2 — Bebek kartı
  if (babyCard) {
    const hl = makeHl(babyCard, 4, scale(12));
    steps.push({
      text: "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.TOP_CENTER,
      arrowOffset: null,
      tooltipTop: top(hl, "below"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 3 — Bebek ekle butonu
  if (babyCard) {
    const BTN = scale(36);
    const BTN_PAD = scale(16);

    let addBtnM;
    if (addBtn && addBtn.width > 0 && addBtn.height > 0) {
      addBtnM = addBtn;
    } else {
      // Güvenilir fallback: babyCard sağ-alt köşesi
      addBtnM = {
        x: babyCard.x + babyCard.width - BTN - BTN_PAD,
        y: babyCard.y + babyCard.height - BTN - BTN_PAD,
        width: BTN,
        height: BTN,
      };
    }

    const hl = makeHl(addBtnM, 6, scale(20));
    steps.push({
      text: "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.TOP_RIGHT,
      arrowOffset: scale(20),
      tooltipTop: top(hl, "below"),
      tooltipLeft: Math.max(
        PAD,
        Math.min(W - PAD - TW, hl.x + hl.width / 2 - TW / 2),
      ),
      tooltipWidth: TW,
    });
  }

  // Adım 4 — Dots
  // Tek bebek varsa dots render edilmez → bu adımı tamamen atla
  if (babyCard && dotsArea && dotsArea.width > 0 && dotsArea.height > 0) {
    // dotsArea tüm container genişliğini ölçüyor.
    // Gerçek dots genişliği: her dot scale(8), aralarında Gap.sm (~scale(4))
    // 2 dot için: 2*8 + 1*4 = 20px → scale(20) + biraz padding
    const DOT_SIZE = scale(8);
    const DOT_GAP = scale(4);
    // Kaç dot olduğunu bilemiyoruz ama dotsArea.height'tan anlayabiliriz
    // En güvenli: sabit küçük genişlik, merkeze hizalı
    const hlW = scale(48); // 2-3 dot için yeterli
    const hlH = dotsArea.height + scale(8);
    const hlX = dotsArea.x + dotsArea.width / 2 - hlW / 2;
    const hlY = dotsArea.y - scale(4);
    const hl = {
      x: hlX,
      y: hlY,
      width: hlW,
      height: hlH,
      r: scale(8),
    };
    steps.push({
      text: "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.TOP_CENTER,
      arrowOffset: null,
      tooltipTop: top(hl, "below"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 5 — Aktiviteler + Bebeğim tab
  if (activitySection) {
    const hl = makeHl(activitySection, 4, scale(8));
    const tabHl = makeHl(tab(1), 4, scale(8));
    steps.push({
      text: "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
      highlights: [hl, tabHl],
      arrow: ARROW_POSITION.TOP_CENTER,
      arrowOffset: null,
      tooltipTop: top(hl, "below"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 6 — İçerikler + İçerikler tab
  if (contentSection) {
    const hl = makeHl(contentSection, 4, scale(12));
    const tabHl = makeHl(tab(2), 4, scale(8));
    steps.push({
      text: "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
      highlights: [hl, tabHl],
      arrow: ARROW_POSITION.BOTTOM_CENTER,
      arrowOffset: null,
      tooltipTop: top(hl, "above"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 7 — Takvim tab
  {
    const hl = makeHl(tab(3), 4, scale(8));
    steps.push({
      text: "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.BOTTOM_RIGHT,
      arrowOffset: scale(32),
      tooltipTop: top(hl, "above"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
  }

  // Adım 8 — Bildirim
  if (notifIcon) {
    const iconOffset = scale(6);
    const adjustedNotif = {
      x: notifIcon.x,
      y: notifIcon.y + iconOffset,
      width: notifIcon.width,
      height: notifIcon.height - iconOffset,
    };
    const hl = makeHl(adjustedNotif, 4, scale(8));
    steps.push({
      text: "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
      highlights: [hl],
      arrow: ARROW_POSITION.TOP_RIGHT,
      arrowOffset: scale(16),
      tooltipTop: top(hl, "below"),
      tooltipLeft: left(hl),
      tooltipWidth: TW,
    });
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
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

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
