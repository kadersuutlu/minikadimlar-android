// components/OnboardingTooltip.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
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

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Design dimensions (Figma)
const DESIGN_WIDTH = 375;
const DESIGN_HEIGHT = 812;

// Scale helpers for coordinate conversion
const scaleX = (x) => (x / DESIGN_WIDTH) * SCREEN_WIDTH;
const scaleY = (y) => (y / DESIGN_HEIGHT) * SCREEN_HEIGHT;

// Arrow positions enum
const ARROW_POSITION = {
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_CENTER: "bottom-center",
  BOTTOM_RIGHT: "bottom-right",
};

// Onboarding steps data
const ONBOARDING_STEPS = [
  {
    id: 1,
    text: "Profiline, bebeklerine ve okuma listelerine buradan ulaşabilir; kişisel bilgilerini de dilediğinde kolayca güncelleyebilirsin.",
    arrowPosition: ARROW_POSITION.TOP_LEFT,
    highlightArea: {
      x: 8,
      y: 30,
      width: 145,
      height: 70,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 135,
      left: 32,
      right: 16,
    },
    arrowOffset: 35,
  },
  {
    id: 2,
    text: "Bebeğinin temel bilgilerini buradan görüntüleyebilirsin.",
    arrowPosition: ARROW_POSITION.TOP_CENTER,
    highlightArea: {
      x: 8,
      y: 95,
      width: 360,
      height: 145,
      borderRadius: 12,
    },
    tooltipPosition: {
      top: 250,
      left: 62,
      right: 62,
    },
  },
  {
    id: 3,
    text: "Yeni bebek ekleyip tüm bebeklerini tek bir uygulamadan takip edebilirsin.",
    arrowPosition: ARROW_POSITION.TOP_RIGHT,
    highlightArea: {
      x: 296,
      y: 173,
      width: 50,
      height: 50,
      borderRadius: 25,
    },
    tooltipPosition: {
      top: 230,
      left: 100,
      right: 8,
    },
    arrowOffset: 30,
  },
  {
    id: 4,
    text: "Tüm bebek profillerinin arasında buradan kolayca geçiş yapabilirsin.",
    arrowPosition: ARROW_POSITION.TOP_CENTER,
    highlightArea: {
      x: 150,
      y: 210,
      width: 75,
      height: 24,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 250,
      left: 48,
      right: 48,
    },
  },
  {
    id: 5,
    text: "Bebeğinin günlük aktivitelerini ve semptomlarını kaydederek beslenme, gelişim ve uyku takibi yapabilirsin.",
    arrowPosition: ARROW_POSITION.TOP_CENTER,
    highlightArea: {
      x: 16,
      y: 260,
      width: 343,
      height: 130,
      borderRadius: 8,
    },
    // İkinci highlight - Bebeğim tab
    secondHighlightArea: {
      x: 110,
      y: 760,
      width: 70,
      height: 55,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 405,
      left: 48,
      right: 48,
    },
  },
  {
    id: 6,
    text: "Özenle hazırlanmış içeriklerimizi okuyup bilgi edinebilir ve bebeğinle masal keyfi yapabilirsin. İstediğin içerikleri de kaydedebilirsin.",
    arrowPosition: ARROW_POSITION.BOTTOM_CENTER,
    highlightArea: {
      x: 16,
      y: 385,
      width: 343,
      height: 290,
      borderRadius: 8,
    },
    // İkinci highlight - İçerikler tab
    secondHighlightArea: {
      x: 200,
      y: 760,
      width: 70,
      height: 55,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 180,
      left: 32,
      right: 32,
    },
  },
  {
    id: 7,
    text: "Bebeğinin gelişim serüvenindeki tüm aktiviteleri, semptomları, dönüm noktaları ve randevularını tek bir takvimde kolayca bulabilirsin.",
    arrowPosition: ARROW_POSITION.BOTTOM_RIGHT,
    highlightArea: {
      x: 285,
      y: 760,
      width: 80,
      height: 55,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 550,
      left: 96,
      right: 8,
    },
    arrowOffset: 35,
  },
  {
    id: 8,
    text: "Bildirimler sayesinde önemli hatırlatmalara ve güncellemelere anında ulaşabilirsin.",
    arrowPosition: ARROW_POSITION.TOP_RIGHT,
    highlightArea: {
      x: 315,
      y: 43,
      width: 44,
      height: 44,
      borderRadius: 8,
    },
    tooltipPosition: {
      top: 100,
      left: 96,
      right: 8,
    },
    arrowOffset: 18,
  },
];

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

// Helper function to get scaled highlight values
const getScaledHighlight = (area) => {
  const scaledX = scaleX(area.x);
  const scaledY = scaleY(area.y);
  const scaledWidth = scaleX(area.width);
  const scaledHeight = scaleY(area.height);
  const scaledRadius = scale(area.borderRadius);
  const maxRadius = Math.min(scaledWidth / 2, scaledHeight / 2);
  const r = Math.min(scaledRadius, maxRadius);

  return { scaledX, scaledY, scaledWidth, scaledHeight, r };
};

// SVG Overlay with rounded cutout (supports multiple highlights)
const OverlayWithCutout = ({ highlightArea, secondHighlightArea }) => {
  const h1 = getScaledHighlight(highlightArea);
  const h2 = secondHighlightArea
    ? getScaledHighlight(secondHighlightArea)
    : null;

  return (
    <Svg
      width={SCREEN_WIDTH}
      height={SCREEN_HEIGHT}
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Mask id="cutoutMask">
          {/* White = visible (dark overlay) */}
          <Rect
            x="0"
            y="0"
            width={SCREEN_WIDTH}
            height={SCREEN_HEIGHT}
            fill="white"
          />
          {/* Black = transparent (cutout hole 1) */}
          <Rect
            x={h1.scaledX}
            y={h1.scaledY}
            width={h1.scaledWidth}
            height={h1.scaledHeight}
            rx={h1.r}
            ry={h1.r}
            fill="black"
          />
          {/* Black = transparent (cutout hole 2) - if exists */}
          {h2 && (
            <Rect
              x={h2.scaledX}
              y={h2.scaledY}
              width={h2.scaledWidth}
              height={h2.scaledHeight}
              rx={h2.r}
              ry={h2.r}
              fill="black"
            />
          )}
        </Mask>
      </Defs>

      {/* Dark overlay with mask applied */}
      <Rect
        x="0"
        y="0"
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        fill="rgba(0, 0, 0, 0.75)"
        mask="url(#cutoutMask)"
      />

      {/* Highlight border 1 */}
      <Rect
        x={h1.scaledX}
        y={h1.scaledY}
        width={h1.scaledWidth}
        height={h1.scaledHeight}
        rx={h1.r}
        ry={h1.r}
        fill="none"
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="2"
      />

      {/* Highlight border 2 - if exists */}
      {h2 && (
        <Rect
          x={h2.scaledX}
          y={h2.scaledY}
          width={h2.scaledWidth}
          height={h2.scaledHeight}
          rx={h2.r}
          ry={h2.r}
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
  const arrowWidth = 16;
  const arrowHeight = 8;
  const isTop = position.includes("top");
  const isBottom = position.includes("bottom");

  // Horizontal position calculation
  let horizontalStyle = {};
  if (position.includes("left")) {
    horizontalStyle = { left: scaleX(arrowOffset || 40) };
  } else if (position.includes("right")) {
    horizontalStyle = { right: scaleX(arrowOffset || 40) };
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
  const [currentStep, setCurrentStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  const totalSteps = ONBOARDING_STEPS.length;
  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === totalSteps - 1;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, currentStep]);

  const handleNext = useCallback(async () => {
    if (isLastStep) {
      // Mark onboarding as completed
      await AsyncStorage.setItem("onboardingCompleted", "true");
      onComplete?.();
    } else {
      // Fade out and in for next step
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
      setCurrentStep((prev) => prev + 1);
    }
  }, [isLastStep, fadeAnim, onComplete]);

  if (!visible || !step) return null;

  // Calculate tooltip positions
  const tooltipTop = scaleY(step.tooltipPosition.top);
  const tooltipLeft = scaleX(step.tooltipPosition.left);
  const tooltipRight = scaleX(step.tooltipPosition.right);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* SVG Overlay with rounded cutout(s) */}
        <OverlayWithCutout
          highlightArea={step.highlightArea}
          secondHighlightArea={step.secondHighlightArea}
        />

        {/* Tooltip */}
        <Animated.View
          style={[
            styles.tooltipContainer,
            {
              top: tooltipTop,
              left: tooltipLeft,
              right: tooltipRight,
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

            {/* Content */}
            <Text style={styles.tooltipText}>{step.text}</Text>

            {/* Footer */}
            <View style={styles.tooltipFooter}>
              {/* Step indicator */}
              <View style={styles.stepIndicator}>
                <Text style={styles.currentStep}>{currentStep + 1}</Text>
                <Text style={styles.stepDivider}>/</Text>
                <Text style={styles.totalSteps}>{totalSteps}</Text>
              </View>

              {/* Next/Done button */}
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

export { ONBOARDING_STEPS, ARROW_POSITION };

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
