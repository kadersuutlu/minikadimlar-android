// screens/SignUpSignInScreen.js
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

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
import Star from "../../assets/img/star.svg";
import StarFull from "../../assets/img/StarFull.svg";

const SignUpSignInScreen = ({ navigation }) => {
  // Dinamik boyutlar için hooks
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Navigation handlers
  const handleSignUp = () => navigation.navigate("SignUp");
  const handleSignIn = () => navigation.navigate("SignIn");

  // Dinamik değerler
  const dynamicStyles = {
    logoWidth: isTablet ? moderateScale(240) : moderateScale(200),
    logoHeight: isTablet ? moderateScale(312) : moderateScale(260),
    buttonBottomPadding: Math.max(
      verticalScale(20),
      insets.bottom + verticalScale(10)
    ),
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
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Decorative Elements - Yıldızlar */}
        <View style={styles.decorativeContainer} pointerEvents="none">
          <View style={styles.starLeftContainer}>
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>

          <View style={styles.starRightContainer}>
            <StarFull width={moderateScale(70)} height={moderateScale(68)} />
          </View>
        </View>

        {/* Main Content */}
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
              {/* Gradient Title */}
              <MaskedView
                style={styles.maskedViewContainer}
                maskElement={<Text style={styles.titleMask}>Hoş Geldiniz</Text>}
              >
                <LinearGradient
                  colors={palette.gradients.gradient2}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientFill}
                />
              </MaskedView>

              {/* Subtitle */}
              <Text style={styles.subtitle}>
                Bebeğiniz büyürken, biz de sizin yol arkadaşınız olalım
              </Text>
            </View>

            {/* Buttons */}
            <View
              style={[
                styles.buttonsContainer,
                { paddingBottom: dynamicStyles.buttonBottomPadding },
              ]}
            >
              {/* Kayıt Ol Button */}
              <CustomButton
                title="Kayıt Ol"
                variant="active"
                onPress={handleSignUp}
                style={styles.signUpButton}
                textStyle={styles.buttonText}
                activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
              />

              {/* Giriş Yap Button - Gradient Border */}
              <View style={styles.gradientBorderContainer}>
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientBorder}
                >
                  <TouchableOpacity
                    style={styles.innerButton}
                    onPress={handleSignIn}
                    activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
                  >
                    <MaskedView
                      style={styles.maskedViewButton}
                      maskElement={
                        <Text style={styles.innerButtonTextMask}>
                          Giriş Yap
                        </Text>
                      }
                    >
                      <LinearGradient
                        colors={palette.gradients.gradient1}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.maskedGradient}
                      />
                    </MaskedView>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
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
  starLeftContainer: {
    position: "absolute",
    bottom: verticalScale(200),
    left: scale(30),
  },
  starRightContainer: {
    position: "absolute",
    top: verticalScale(280),
    right: scale(18),
  },

  // ==================== Content Styles ====================
  content: {
    flex: 1,
    zIndex: 2,
    justifyContent: "space-between",
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(40),
  },
  logoContainer: {
    alignItems: "center",
  },

  // ==================== Text Styles ====================
  textContainer: {
    alignItems: "center",
  },
  maskedViewContainer: {
    width: "100%",
    height: moderateScale(60),
    justifyContent: "center",
    alignItems: "center",
  },
  titleMask: {
    ...TextStyles.h1SemiBold,
    color: palette.black,
    textAlign: "center",
    backgroundColor: "transparent",
  },
  gradientFill: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  subtitle: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray600,
    textAlign: "center",
    paddingHorizontal: scale(isSmallDevice ? 16 : 20),
    marginTop: verticalScale(8),
  },

  // ==================== Button Styles ====================
  buttonsContainer: {
    width: "100%",
  },
  signUpButton: {
    width: "100%",
    marginBottom: verticalScale(16),
  },
  buttonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
  },

  // Gradient Border Button
  gradientBorderContainer: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: scale(24),
    padding: scale(1.5),
  },
  innerButton: {
    backgroundColor: palette.white,
    borderRadius: scale(22),
    height: verticalScale(46),
    justifyContent: "center",
    alignItems: "center",
  },
  maskedViewButton: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  innerButtonTextMask: {
    ...TextStyles.h5Medium,
    color: palette.black,
    textAlign: "center",
    backgroundColor: "transparent",
  },
  maskedGradient: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
});

export default SignUpSignInScreen;
