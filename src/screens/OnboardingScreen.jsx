import {
  View,
  StyleSheet,
  Text,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

import {
  HorizontalSpacing,
  VerticalSpacing,
  ScreenInfo,
} from "../constants/Spacing";
// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  isTablet,
} from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";

// Assets
import Logo from "../../assets/img/logo.svg";
import Flower1 from "../../assets/img/flower1.svg";
import Flower2 from "../../assets/img/flower2.svg";
import Bottle from "../../assets/img/streamline-cyber-color_baby-milk-bottle.svg";
import Star from "../../assets/img/star.svg";

// External Libraries
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Alert } from "react-native";

const OnboardingScreen = ({ navigation }) => {
  console.log(
    "TextStyles.bodyMediumRegular.fontSize:",
    TextStyles.bodyMediumRegular.fontSize,
  );
  console.log(
    "TextStyles.h1SemiBold.fontSize:",
    TextStyles.h1SemiBold.fontSize,
  );
  // Dinamik boyutlar için hooks (ekran döndürmede güncellenir)
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const handleGetStarted = () => {
    navigation.navigate("SignUpSignIn");
  };

  // Dinamik değerler
  const dynamicStyles = {
    // Dekoratif elemanların pozisyonları - safe area'ya göre ayarlanmış
    topFlowerTop: verticalScale(18) + insets.top,
    starLeftTop: verticalScale(620),
    starRightTop: verticalScale(400),

    // Logo boyutu - tablet için büyütme
    logoWidth: isTablet ? moderateScale(200) : moderateScale(160),
    logoHeight: isTablet ? moderateScale(262) : moderateScale(210),

    // Buton alt padding - insets.bottom'ı kullanma, sabit değer ver
    buttonBottomPadding: verticalScale(24),
  };
  return (
    <View style={styles.container}>
      {/* StatusBar - iOS ve Android uyumlu */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === "android"}
      />

      <LinearGradient
        colors={palette.gradients.onboarding}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Decorative Elements - Safe area dışında, arka planda */}
        <View style={styles.decorativeContainer} pointerEvents="none">
          {/* Sağ üst çiçek */}
          <View
            style={[
              styles.topRightFlowerContainer,
              { top: dynamicStyles.topFlowerTop },
            ]}
          >
            <Flower2 width={moderateScale(68)} height={moderateScale(70)} />
          </View>

          {/* Sol alt çiçek */}
          <View style={styles.bottomLeftFlowerContainer}>
            <Flower1 width={moderateScale(68)} height={moderateScale(70)} />
          </View>

          {/* Sağ biberon */}
          <View style={styles.rightBottleContainer}>
            <Bottle width={moderateScale(63)} height={moderateScale(63)} />
          </View>

          {/* Sol yıldız */}
          <View
            style={[
              styles.starLeftContainer,
              { top: dynamicStyles.starLeftTop },
            ]}
          >
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>

          {/* Sağ yıldız */}
          <View
            style={[
              styles.starRightContainer,
              { top: dynamicStyles.starRightTop },
            ]}
          >
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>
        </View>

        {/* Main Content - Safe area içinde */}
        <SafeAreaView style={styles.safeContent} edges={["top", "bottom"]}>
          <View style={styles.content}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <Logo
                width={dynamicStyles.logoWidth}
                height={dynamicStyles.logoHeight}
              />
            </View>

            {/* Text Content */}
            <View style={styles.textContainer}>
              {/* Gradient Title with MaskedView */}
              <MaskedView
                maskElement={
                  <Text style={styles.titleMask}>Minik Adımlar</Text>
                }
              >
                <LinearGradient
                  colors={palette.gradients.gradient2}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.titleGradient}
                />
              </MaskedView>
              <View>
                <Button
                  title="🔴 LOGOUT & CLEAR CACHE"
                  onPress={async () => {
                    await AsyncStorage.clear();
                    Alert.alert(
                      "✅ Cache Temizlendi",
                      "Uygulamayı yeniden başlatın (Shake > Reload)",
                      [{ text: "OK" }],
                    );
                  }}
                />
                ;
              </View>
              {/* Subtitle */}
              <Text style={styles.subtitle}>
                {ScreenInfo.isShortScreen
                  ? "Bebeğiniz büyürken, biz de sizin\nyol arkadaşınız olalım"
                  : "Bebeğiniz büyürken, biz de sizin\nyol arkadaşınız olalım"}
              </Text>
            </View>

            {/* Button - Home indicator'dan uzak */}
            <View
              style={[
                styles.buttonContainer,
                { paddingBottom: dynamicStyles.buttonBottomPadding },
              ]}
            >
              <CustomButton
                title="Devam Et"
                variant="active"
                onPress={handleGetStarted}
                style={styles.button}
                textStyle={styles.buttonText}
                activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  gradientContainer: {
    flex: 1,
  },
  safeContent: {
    flex: 1,
  },

  // ==================== Decorative Elements ====================
  decorativeContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  topRightFlowerContainer: {
    position: "absolute",
    right: scale(30),
  },
  bottomLeftFlowerContainer: {
    position: "absolute",
    top: verticalScale(268),
    left: scale(33),
  },
  rightBottleContainer: {
    position: "absolute",
    top: verticalScale(320),
    right: scale(56),
  },
  starLeftContainer: {
    position: "absolute",
    left: scale(6),
  },
  starRightContainer: {
    position: "absolute",
    right: scale(12),
  },

  // ==================== Content Styles ====================
  content: {
    flex: 1,
    zIndex: 2,
    paddingHorizontal: HorizontalSpacing.xl,
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: verticalScale(isSmallDevice ? 68 : 80),
  },

  // ==================== Text Styles ====================
  textContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  titleMask: {
    ...TextStyles.h1SemiBold,
    color: palette.black,
    textAlign: "center",
  },
  titleGradient: {
    width: scale(280),
    height: moderateScale(TextStyles.h1SemiBold.lineHeight),
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    ...TextStyles.h5Regular,
    color: palette.gray600,
    textAlign: "center",
    marginTop: VerticalSpacing.md,
    // paddingHorizontal: scale(isSmallDevice ? 0 : 12),
    whiteSpace: "pre-line",
    // iOS için text rendering iyileştirmesi
    ...Platform.select({
      ios: {
        fontWeight: "400",
      },
    }),
  },

  // ==================== Button Styles ====================
  buttonContainer: {
    marginTop: "auto", // ← Butonu en alta it
    paddingBottom: VerticalSpacing.xl,
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default OnboardingScreen;
