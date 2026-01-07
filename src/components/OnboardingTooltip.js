// components/OnboardingTooltip.js
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  useWindowDimensions,
  Animated,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MaskedView from "@react-native-masked-view/masked-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Mask,
} from "react-native-svg";
import { StatusBar } from "expo-status-bar";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import { scale, moderateScale } from "../utils/responsive";

// Arrow positions enum
const ARROW_POSITION = {
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_CENTER: "bottom-center",
  BOTTOM_RIGHT: "bottom-right",
};

// Cihaz tipi belirleme fonksiyonu
const getDeviceType = (width, height) => {
  // iPhone X style (375x812)
  if (width <= 380 && height <= 820) {
    return "small";
  }
  // Pixel 7 (412x915) veya benzeri uzun ekranlar
  if (width > 380 && width <= 420 && height > 900) {
    return "medium-tall";
  }
  // Pixel 7 Pro (412x892) veya benzeri
  if (width > 380 && width <= 420 && height <= 900) {
    return "medium";
  }
  // Daha büyük cihazlar
  if (width > 420) {
    return "large";
  }
  return "medium";
};

// Gradient Text Component
const GradientText = ({ text, style }) => {
  return (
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
};

// SVG Overlay with rounded cutout
const OverlayWithCutout = ({
  highlightArea,
  secondHighlightArea,
  screenWidth,
  screenHeight,
}) => {
  const h1 = highlightArea;
  const h2 = secondHighlightArea;

  return (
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
          <Rect
            x={h1.x}
            y={h1.y}
            width={h1.width}
            height={h1.height}
            rx={h1.borderRadius}
            ry={h1.borderRadius}
            fill="black"
          />
          {h2 && (
            <Rect
              x={h2.x}
              y={h2.y}
              width={h2.width}
              height={h2.height}
              rx={h2.borderRadius}
              ry={h2.borderRadius}
              fill="black"
            />
          )}
        </Mask>
      </Defs>

      <Rect
        x="0"
        y="0"
        width={screenWidth}
        height={screenHeight}
        fill="rgba(0, 0, 0, 0.75)"
        mask="url(#cutoutMask)"
      />

      <Rect
        x={h1.x}
        y={h1.y}
        width={h1.width}
        height={h1.height}
        rx={h1.borderRadius}
        ry={h1.borderRadius}
        fill="none"
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="2"
      />

      {h2 && (
        <Rect
          x={h2.x}
          y={h2.y}
          width={h2.width}
          height={h2.height}
          rx={h2.borderRadius}
          ry={h2.borderRadius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.5)"
          strokeWidth="2"
        />
      )}
    </Svg>
  );
};

// SVG Arrow Component
const TooltipArrow = ({ position, arrowOffset }) => {
  const arrowWidth = scale(16);
  const arrowHeight = scale(8);
  const isTop = position.includes("top");
  const isBottom = position.includes("bottom");

  let horizontalStyle = {};
  if (position.includes("left")) {
    horizontalStyle = { left: arrowOffset || scale(40) };
  } else if (position.includes("right")) {
    horizontalStyle = { right: arrowOffset || scale(40) };
  } else {
    horizontalStyle = { alignSelf: "center" };
  }

  if (isTop) {
    return (
      <View
        style={[styles.arrowContainer, { top: -arrowHeight }, horizontalStyle]}
      >
        <Svg width={arrowWidth} height={arrowHeight} viewBox="0 0 24 12">
          <Defs>
            <SvgLinearGradient
              id="arrowGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={palette.gradients.gradient1[0]} />
              <Stop offset="100%" stopColor={palette.gradients.gradient1[1]} />
            </SvgLinearGradient>
          </Defs>
          <Path d="M12 0L24 12H0L12 0Z" fill="url(#arrowGradient)" />
        </Svg>
      </View>
    );
  }

  if (isBottom) {
    return (
      <View
        style={[
          styles.arrowContainer,
          { bottom: -arrowHeight },
          horizontalStyle,
        ]}
      >
        <Svg width={arrowWidth} height={arrowHeight} viewBox="0 0 24 12">
          <Defs>
            <SvgLinearGradient
              id="arrowGradientBottom"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={palette.gradients.gradient1[0]} />
              <Stop offset="100%" stopColor={palette.gradients.gradient1[1]} />
            </SvgLinearGradient>
          </Defs>
          <Path d="M12 12L0 0H24L12 12Z" fill="url(#arrowGradientBottom)" />
        </Svg>
      </View>
    );
  }

  return null;
};

const OnboardingTooltip = ({ visible, onComplete }) => {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  // Cihaz tipini belirle
  const deviceType = getDeviceType(W, H);

  // Tab genişliği her cihazda aynı mantıkla
  const tabWidth = W / 4;
  const getTabCenterX = useCallback(
    (tabIndex) => tabWidth * tabIndex + tabWidth / 2,
    [tabWidth]
  );

  // Cihaz tipine göre pozisyon değerleri (tab bar dahil)
  const getPositions = useCallback(() => {
    if (deviceType === "small") {
      // iPhone X style (375x812)
      return {
        // Tab bar ayarları - bu cihaz için özel
        tabBar: {
          y: 744, // Tab bar Y pozisyonu
          highlightWidth: 70,
          highlightHeight: 40,
        },
        // Step 1 - Profil
        step1: {
          highlight: { x: 8, y: 30, width: 145, height: 70 },
          tooltip: { top: 108, left: 32, right: 16 },
        },
        // Step 2 - Bebek bilgileri
        step2: {
          highlight: { x: 8, y: 90, height: 145 },
          tooltip: { top: 248, left: 62, right: 62 },
        },
        // Step 3 - Yeni bebek ekle
        step3: {
          highlight: { y: 168, size: 50 },
          tooltip: { top: 228, left: 100, right: 8 },
        },
        // Step 4 - Bebek geçişi
        step4: {
          highlight: { y: 200, width: 75, height: 24 },
          tooltip: { top: 242, left: 48, right: 48 },
        },
        // Step 5 - Günlük aktiviteler
        step5: {
          highlight: { y: 260, height: 130 },
          tooltip: { top: 398, left: 48, right: 48 },
        },
        // Step 6 - İçerikler
        step6: {
          highlight: { y: 385, height: 290 },
          tooltip: { top: 180, left: 32, right: 32 },
        },
        // Step 7 - Takvim
        step7: {
          tooltip: { topOffset: 220, left: 96, right: 8 },
        },
        // Step 8 - Bildirim
        step8: {
          highlight: { x: 16, y: 40, size: 44 },
          tooltip: { topOffset: 8, left: 96, right: 8 },
        },
      };
    } else if (deviceType === "medium-tall") {
      // Pixel 7 (412x915) - Uzun ekran
      return {
        // Tab bar ayarları - bu cihaz için özel
        tabBar: {
          y: 838, // Tab bar Y pozisyonu (915 - 47)
          highlightWidth: 78,
          highlightHeight: 60,
        },
        step1: {
          highlight: { x: 8, y: 50, width: 160, height: 75 },
          tooltip: { top: 138, left: 35, right: 18 },
        },
        step2: {
          highlight: { x: 8, y: 130, height: 160 },
          tooltip: { top: 300, left: 68, right: 68 },
        },
        step3: {
          highlight: { y: 220, size: 55 },
          tooltip: { top: 288, left: 110, right: 8 },
        },
        step4: {
          highlight: { y: 260, width: 82, height: 26 },
          tooltip: { top: 300, left: 52, right: 52 },
        },
        step5: {
          highlight: { y: 300, height: 145 },
          tooltip: { top: 465, left: 52, right: 52 },
        },
        step6: {
          highlight: { y: 420, height: 320 },
          tooltip: { top: 195, left: 35, right: 35 },
        },
        step7: {
          tooltip: { topOffset: 250, left: 105, right: 8 },
        },
        step8: {
          highlight: { x: 14, y: 66, size: 48 },
          tooltip: { topOffset: 10, left: 105, right: 8 },
        },
      };
    } else if (deviceType === "medium") {
      // Pixel 7 Pro (412x892) veya benzeri
      return {
        // Tab bar ayarları - bu cihaz için özel
        tabBar: {
          y: 805, // Tab bar Y pozisyonu (892 - 47)
          highlightWidth: 78,
          highlightHeight: 80,
        },
        step1: {
          highlight: { x: 8, y: 40, width: 158, height: 73 },
          tooltip: { top: 125, left: 35, right: 18 },
        },
        step2: {
          highlight: { x: 8, y: 118, height: 160 },
          tooltip: { top: 300, left: 68, right: 68 },
        },
        step3: {
          highlight: { y: 204, size: 53 },
          tooltip: { top: 272, left: 108, right: 8 },
        },
        step4: {
          highlight: { y: 240, width: 80, height: 25 },
          tooltip: { top: 283, left: 52, right: 52 },
        },
        step5: {
          highlight: { y: 275, height: 142 },
          tooltip: { top: 425, left: 52, right: 52 },
        },
        step6: {
          highlight: { y: 412, height: 310 },
          tooltip: { top: 192, left: 35, right: 35 },
        },
        step7: {
          tooltip: { topOffset: 230, left: 105, right: 8 },
        },
        step8: {
          highlight: { x: 16, y: 60, size: 46 },
          tooltip: { topOffset: 20, left: 105, right: 8 },
        },
      };
    } else {
      // Large devices
      return {
        // Tab bar ayarları - bu cihaz için özel
        tabBar: {
          y: H - 50,
          highlightWidth: 82,
          highlightHeight: 42,
        },
        step1: {
          highlight: { x: 10, y: 35, width: 165, height: 78 },
          tooltip: { top: 122, left: 38, right: 20 },
        },
        step2: {
          highlight: { x: 10, y: 108, height: 158 },
          tooltip: { top: 275, left: 72, right: 72 },
        },
        step3: {
          highlight: { y: 190, size: 58 },
          tooltip: { top: 255, left: 115, right: 10 },
        },
        step4: {
          highlight: { y: 230, width: 85, height: 28 },
          tooltip: { top: 268, left: 55, right: 55 },
        },
        step5: {
          highlight: { y: 290, height: 150 },
          tooltip: { top: 450, left: 55, right: 55 },
        },
        step6: {
          highlight: { y: 435, height: 330 },
          tooltip: { top: 200, left: 38, right: 38 },
        },
        step7: {
          tooltip: { topOffset: 190, left: 110, right: 10 },
        },
        step8: {
          highlight: { x: 58, y: 40, size: 50 },
          tooltip: { topOffset: 12, left: 110, right: 10 },
        },
      };
    }
  }, [deviceType, H]);

  const positions = getPositions();

  // Tab bar değerlerini positions'dan al
  const tabBarY = positions.tabBar.y;
  const tabHighlightWidth = positions.tabBar.highlightWidth;
  const tabHighlightHeight = positions.tabBar.highlightHeight;

  const ONBOARDING_STEPS = useMemo(() => {
    const p = positions;

    return [
      // Step 1 - Profil alanı
      {
        id: 1,
        text: "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
        arrowPosition: ARROW_POSITION.TOP_LEFT,
        highlightArea: {
          x: p.step1.highlight.x,
          y: p.step1.highlight.y,
          width: p.step1.highlight.width,
          height: p.step1.highlight.height,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top: p.step1.tooltip.top,
          left: p.step1.tooltip.left,
          right: p.step1.tooltip.right,
        },
        arrowOffset: scale(35),
      },
      // Step 2 - Bebek bilgileri kartı
      {
        id: 2,
        text: "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
        arrowPosition: ARROW_POSITION.TOP_CENTER,
        highlightArea: {
          x: p.step2.highlight.x,
          y: p.step2.highlight.y,
          width: W - p.step2.highlight.x * 2,
          height: p.step2.highlight.height,
          borderRadius: scale(12),
        },
        tooltipPosition: {
          top: p.step2.tooltip.top,
          left: p.step2.tooltip.left,
          right: p.step2.tooltip.right,
        },
      },
      // Step 3 - Yeni bebek ekle butonu
      {
        id: 3,
        text: "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
        arrowPosition: ARROW_POSITION.TOP_RIGHT,
        highlightArea: {
          x: W - p.step3.highlight.size - 28,
          y: p.step3.highlight.y,
          width: p.step3.highlight.size,
          height: p.step3.highlight.size,
          borderRadius: p.step3.highlight.size / 2,
        },
        tooltipPosition: {
          top: p.step3.tooltip.top,
          left: p.step3.tooltip.left,
          right: p.step3.tooltip.right,
        },
        arrowOffset: scale(30),
      },
      // Step 4 - Bebek geçiş göstergesi
      {
        id: 4,
        text: "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
        arrowPosition: ARROW_POSITION.TOP_CENTER,
        highlightArea: {
          x: (W - p.step4.highlight.width) / 2,
          y: p.step4.highlight.y,
          width: p.step4.highlight.width,
          height: p.step4.highlight.height,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top: p.step4.tooltip.top,
          left: p.step4.tooltip.left,
          right: p.step4.tooltip.right,
        },
      },
      // Step 5 - Günlük aktiviteler + Bebeğim tab
      {
        id: 5,
        text: "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
        arrowPosition: ARROW_POSITION.TOP_CENTER,
        highlightArea: {
          x: 16,
          y: p.step5.highlight.y,
          width: W - 32,
          height: p.step5.highlight.height,
          borderRadius: scale(8),
        },
        secondHighlightArea: {
          x: getTabCenterX(1) - tabHighlightWidth / 2,
          y: tabBarY,
          width: tabHighlightWidth,
          height: tabHighlightHeight,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top: p.step5.tooltip.top,
          left: p.step5.tooltip.left,
          right: p.step5.tooltip.right,
        },
      },
      // Step 6 - İçerikler bölümü + İçerikler tab
      {
        id: 6,
        text: "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
        arrowPosition: ARROW_POSITION.BOTTOM_CENTER,
        highlightArea: {
          x: 16,
          y: p.step6.highlight.y,
          width: W - 32,
          height: p.step6.highlight.height,
          borderRadius: scale(8),
        },
        secondHighlightArea: {
          x: getTabCenterX(2) - tabHighlightWidth / 2,
          y: tabBarY,
          width: tabHighlightWidth,
          height: tabHighlightHeight,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top: p.step6.tooltip.top,
          left: p.step6.tooltip.left,
          right: p.step6.tooltip.right,
        },
      },
      // Step 7 - Takvim tab
      {
        id: 7,
        text: "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
        arrowPosition: ARROW_POSITION.BOTTOM_RIGHT,
        highlightArea: {
          x: getTabCenterX(3) - tabHighlightWidth / 2,
          y: tabBarY,
          width: tabHighlightWidth,
          height: tabHighlightHeight,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top: tabBarY - p.step7.tooltip.topOffset,
          left: p.step7.tooltip.left,
          right: p.step7.tooltip.right,
        },
        arrowOffset: scale(35),
      },
      // Step 8 - Bildirim ikonu
      {
        id: 8,
        text: "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
        arrowPosition: ARROW_POSITION.TOP_RIGHT,
        highlightArea: {
          x: W - p.step8.highlight.x - p.step8.highlight.size,
          y: p.step8.highlight.y,
          width: p.step8.highlight.size,
          height: p.step8.highlight.size,
          borderRadius: scale(8),
        },
        tooltipPosition: {
          top:
            p.step8.highlight.y +
            p.step8.highlight.size +
            p.step8.tooltip.topOffset,
          left: p.step8.tooltip.left,
          right: p.step8.tooltip.right,
        },
        arrowOffset: scale(18),
      },
    ];
  }, [
    W,
    positions,
    tabBarY,
    tabHighlightWidth,
    tabHighlightHeight,
    getTabCenterX,
  ]);

  const totalSteps = ONBOARDING_STEPS.length;
  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === totalSteps - 1;

  useEffect(() => {
    if (visible) {
      setCurrentStep(0);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  useEffect(() => {
    if (visible && currentStep > 0) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [currentStep]);

  const handleNext = useCallback(async () => {
    if (isLastStep) {
      await AsyncStorage.setItem("onboardingCompleted", "true");
      onComplete?.();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start(() => {
        setCurrentStep((prev) => prev + 1);
      });
    }
  }, [isLastStep, fadeAnim, onComplete]);

  if (!visible || !step) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      {visible && <StatusBar style="light" />}

      <View style={styles.container}>
        <OverlayWithCutout
          highlightArea={step.highlightArea}
          secondHighlightArea={step.secondHighlightArea}
          screenWidth={W}
          screenHeight={H}
        />

        <Animated.View
          style={[
            styles.tooltipContainer,
            {
              top: step.tooltipPosition.top,
              left: step.tooltipPosition.left,
              right: step.tooltipPosition.right,
              opacity: fadeAnim,
            },
          ]}
        >
          <LinearGradient
            colors={palette.gradients.gradient1}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tooltipGradient}
          >
            <TooltipArrow
              position={step.arrowPosition}
              arrowOffset={step.arrowOffset}
            />

            <Text style={styles.tooltipText}>{step.text}</Text>

            <View style={styles.tooltipFooter}>
              <View style={styles.stepIndicator}>
                <Text style={styles.currentStep}>{currentStep + 1}</Text>
                <Text style={styles.stepDivider}>/</Text>
                <Text style={styles.totalSteps}>{totalSteps}</Text>
              </View>

              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleNext}
                activeOpacity={0.8}
              >
                <GradientText
                  text={isLastStep ? "Bitti" : "İleri"}
                  style={styles.nextButtonText}
                />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Check if onboarding should be shown
export const checkOnboardingStatus = async () => {
  try {
    const completed = await AsyncStorage.getItem("onboardingCompleted");
    return completed !== "true";
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return true;
  }
};

// Reset onboarding (for testing)
export const resetOnboarding = async () => {
  try {
    await AsyncStorage.removeItem("onboardingCompleted");
    return { success: true };
  } catch (error) {
    console.error("Error resetting onboarding:", error);
    return { success: false, error };
  }
};

export { ARROW_POSITION };

export default OnboardingTooltip;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  arrowContainer: {
    position: "absolute",
  },
  tooltipContainer: {
    position: "absolute",
  },
  tooltipGradient: {
    borderRadius: scale(16),
    padding: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.lg,
    paddingBottom: VerticalSpacing.md,
  },
  tooltipText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.white,
    marginBottom: VerticalSpacing.md,
    lineHeight: moderateScale(22),
  },
  tooltipFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  currentStep: {
    ...TextStyles.bodyMediumRegular,
    color: "#EDEDED",
  },
  stepDivider: {
    ...TextStyles.bodyMediumRegular,
    color: "rgba(237, 237, 237, 0.6)",
  },
  totalSteps: {
    ...TextStyles.bodyMediumRegular,
    color: "rgba(237, 237, 237, 0.6)",
  },
  nextButton: {
    backgroundColor: palette.white,
    borderRadius: scale(6),
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.xs,
  },
  nextButtonText: {
    ...TextStyles.bodyMediumMedium,
  },
});
