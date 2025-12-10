// screens/EmailSentSuccessMessage.js
import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const EmailSentSuccessMessage = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(40) : moderateScale(60),
    logoHeight: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  // Dynamic text content based on screen size
  const titleText = isSmallDevice
    ? "Şifre Yenileme\nBağlantınızı Gönderdik"
    : "Şifre Yenileme Bağlantınızı\nGönderdik";

  const subtitleText = isSmallDevice
    ? "zynp@gmail.com mail adresinize\nşifre yenileme bağlantınızı\ngönderdik."
    : "zynp@gmail.com mail adresinize şifre yenileme\nbağlantınızı gönderdik.";

  return (
    <View style={styles.container}>
      {/* StatusBar */}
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
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>

            <View style={styles.logoContainer}>
              <Logo
                width={dynamicStyles.logoWidth}
                height={dynamicStyles.logoHeight}
              />
            </View>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Title */}
              <View style={styles.textContainer}>
                <Text style={styles.title}>{titleText}</Text>
                <Text style={styles.subtitle}>{subtitleText}</Text>
              </View>

              {/* Button */}
              <View style={styles.buttonWrapper}>
                <CustomButton
                  title="Devam Et"
                  variant="active"
                  onPress={() => navigation.navigate("CreateNewPasswordScreen")}
                  style={styles.submitButton}
                  textStyle={styles.submitButtonText}
                  activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
                />
              </View>
            </View>
          </ScrollView>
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
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(40),
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: scale(16),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-30),
  },

  // ==================== Content Styles ====================
  content: {
    width: "100%",
  },
  textContainer: {
    width: "100%",
  },
  title: {
    ...TextStyles.h5Medium,
    marginBottom: verticalScale(8),
    color: palette.gray900,
    textAlign: "left",
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    marginBottom: verticalScale(108),
    color: palette.gray400,
    lineHeight: moderateScale(20),
  },

  // ==================== Button Styles ====================
  buttonWrapper: {
    width: "100%",
    marginTop: verticalScale(12),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default EmailSentSuccessMessage;
