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
import { useNavigation, useRoute } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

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
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // ✅ Route'dan email'i al
  const email = route.params?.email || "";

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(60) : moderateScale(70),
    logoHeight: isSmallDevice ? moderateScale(80) : moderateScale(90),
  };

  // ✅ YENİ: Geri dön butonu - Login ekranına yönlendir
  const handleBackPress = () => {
    navigation.navigate("SignIn");
  };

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
              testID="reset_link_sent_back_button"
              accessibilityLabel="reset_link_sent_back_button"
              onPress={handleBackPress}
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
                <Text
                  testID="reset_link_sent_title"
                  accessibilityLabel="reset_link_sent_title"
                  style={styles.title}
                >
                  Şifre Yenileme Bağlantınızı{"\n"}Gönderdik
                </Text>
                <Text
                  testID="reset_link_sent_subtitle"
                  accessibilityLabel="reset_link_sent_subtitle"
                  style={styles.subtitle}
                >
                  {email} mail adresinize şifre yenileme{"\n"}bağlantınızı
                  gönderdik.
                </Text>
                <Text
                  testID="reset_link_sent_info_text"
                  accessibilityLabel="reset_link_sent_info_text"
                  style={styles.infoText}
                >
                  Lütfen email kutunuzu kontrol edin ve linke tıklayarak
                  şifrenizi sıfırlayın.
                </Text>
              </View>

              {/* Button */}
              <View style={styles.buttonWrapper}>
                <CustomButton
                  testID="reset_link_sent_continue_button"
                  accessibilityLabel="reset_link_sent_continue_button"
                  title="Giriş Yap"
                  variant="active"
                  onPress={handleBackPress}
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
  // Container Styles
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
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Header Styles
  header: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing.xs,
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
    left: HorizontalSpacing.md,
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  // Content Styles
  content: {
    width: "100%",
  },
  textContainer: {
    width: "100%",
  },
  title: {
    ...TextStyles.h5Medium,
    marginBottom: VerticalSpacing.xs,
    color: palette.gray900,
    textAlign: "left",
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    marginBottom: VerticalSpacing.md,
    color: palette.gray400,
    lineHeight: moderateScale(20),
  },
  infoText: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xl"],
    lineHeight: moderateScale(18),
  },

  // Button Styles
  buttonWrapper: {
    width: "100%",
    marginTop: VerticalSpacing.sm,
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default EmailSentSuccessMessage;
