// screens/MagicLinkScreen.js
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { checkTokenStatus } from "../utils/tokenUtils";

// Components
import CustomButton from "../components/CustomButton";

// Assets
import EmailLink from "../../assets/icons/EmailLink.svg";

// ─────────────────────────────────────────────
// Gradient renkleri (Image 1 referansı)
// F7EDF5 %0 → E8F3FD %52 → EAFBF3 %100
// Yön: Çapraz — sol üst (0,0) → sağ alt (1,1)
// ─────────────────────────────────────────────
const GRADIENT_COLORS = ["#F7EDF5", "#E8F3FD", "#EAFBF3"];
const GRADIENT_LOCATIONS = [0, 0.52, 1];

// ─────────────────────────────────────────────
// AnimatedDots — 3 nokta pulse animasyonu
// ─────────────────────────────────────────────
const AnimatedDots = () => {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  const pulseDot = (dot, delay) =>
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(dot, {
          toValue: 1,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(dot, {
          toValue: 0.3,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(800 - delay),
      ]),
    );

  useEffect(() => {
    pulseDot(dot1, 0).start();
    pulseDot(dot2, 267).start();
    pulseDot(dot3, 534).start();
  }, []);

  const dotStyle = (opacity) => ({
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    backgroundColor: palette.gray400 || "#9CA3AF",
    opacity,
    marginHorizontal: scale(4),
  });

  return (
    <View style={styles.dotsContainer}>
      <Animated.View style={dotStyle(dot1)} />
      <Animated.View style={dotStyle(dot2)} />
      <Animated.View style={dotStyle(dot3)} />
    </View>
  );
};

// ─────────────────────────────────────────────
// MagicLinkScreen
// ─────────────────────────────────────────────
const MagicLinkScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // Deep link'ten gelen token
  const token = route.params?.token || null;
  const tokenStatus = checkTokenStatus(token);

  const handleContinue = () => {
    navigation.navigate("CreateNewPasswordScreen", { token });
  };

  const handleRequestNewLink = () => {
    navigation.navigate("ForgotPassword");
  };

  const isExpired = tokenStatus.isExpired || !tokenStatus.isValid;

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === "android"}
      />

      <LinearGradient
        colors={GRADIENT_COLORS}
        locations={GRADIENT_LOCATIONS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          {/* ── Üst: Merkez içerik ── */}
          <View style={styles.centerContent}>
            {/* ── İkon ── */}
            <View style={styles.iconContainer}>
              <EmailLink
                width={moderateScale(160)}
                height={moderateScale(160)}
              />
            </View>

            {/* ── Başlık / Yazı ── */}
            <Text
              testID="magic_link_redirect_text"
              accessibilityLabel="magic_link_redirect_text"
              style={[
                styles.label,
                isExpired && { ...TextStyles.h5Medium, color: palette.gray600 || "#374151" },
              ]}
            >
              {isExpired
                ? "Bağlantının Süresi Doldu"
                : "Uygulamaya yönlendiriliyorsunuz"}
            </Text>

            {isExpired ? (
              <Text style={styles.subLabel}>
                Bu şifre sıfırlama bağlantısının geçerlilik süresi dolmuştur.
                Güvenliğiniz için lütfen yeni bir bağlantı talep edin.
              </Text>
            ) : (
              /* ── 3 Nokta Loading ── */
              <AnimatedDots />
            )}
          </View>

          {/* ── Alt: Butonlar ── */}
          <View style={styles.buttonContainer}>
            {isExpired ? (
              <>
                <CustomButton
                  testID="magic_link_request_new_button"
                  accessibilityLabel="magic_link_request_new_button"
                  title="Yeni Link Talep Et"
                  variant="active"
                  onPress={handleRequestNewLink}
                  fullWidth
                  activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
                  style={{ marginBottom: verticalScale(12) }}
                />
                <TouchableOpacity
                  onPress={() => navigation.navigate("SignIn")}
                  style={{ alignItems: "center", paddingVertical: verticalScale(8) }}
                >
                  <Text style={{ ...TextStyles.bodyMediumMedium, color: palette.gray500 }}>
                    Giriş Yap'a Dön
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <CustomButton
                testID="magic_link_continue_button"
                accessibilityLabel="magic_link_continue_button"
                title="Uygulamaya Git"
                variant="active"
                onPress={handleContinue}
                fullWidth
                activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
              />
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAFBF3", // gradient son rengi — bottom bar için
  },
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },

  // Üst bölüm: ikon + yazı + nokta — tam ortada
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: HorizontalSpacing.xl,
    gap: verticalScale(24),
  },

  // İkon
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(8),
  },

  // Yazı — h6Medium, gray500
  label: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    textAlign: "center",
  },
  subLabel: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400 || "#6B7280",
    textAlign: "center",
    lineHeight: verticalScale(22),
    paddingHorizontal: HorizontalSpacing.sm,
  },

  // 3 Nokta
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: verticalScale(4),
  },

  // Buton — OnboardingScreen gibi en altta
  buttonContainer: {
    paddingHorizontal: HorizontalSpacing.xl,
    paddingBottom: VerticalSpacing.xl,
  },
});

export default MagicLinkScreen;
