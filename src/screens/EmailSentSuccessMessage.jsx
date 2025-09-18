import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomButton from "../components/CustomButton";

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const EmailSentSuccessMessage = () => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FFFFFF" : "transparent"}
        barStyle="dark-content"
      />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Logo
              width={moderateScale(width < 360 ? 40 : 60)}
              height={moderateScale(width < 360 ? 70 : 90)}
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
                style={[
                  Typography.styles.h5Medium,
                  {
                    marginBottom: verticalScale(8),
                    color: Colors.neutral[900],
                    textAlign: "left",
                    lineHeight: moderateScale(
                      Typography.styles.h5Medium.lineHeight
                    ),
                  },
                ]}
              >
                {width < 360
                  ? "Şifre Yenileme\nBağlantınızı Gönderdik"
                  : "Şifre Yenileme Bağlantınızı\nGönderdik"}
              </Text>
              <Text
                style={[
                  Typography.styles.body3,
                  {
                    marginBottom: verticalScale(108),
                    lineHeight: moderateScale(
                      Typography.styles.body3.lineHeight
                    ),
                  },
                ]}
              >
                {width < 360
                  ? "zynp@gmail.com mail adresinize\nşifre yenileme bağlantınızı\ngönderdik."
                  : "zynp@gmail.com mail adresinize şifre yenileme\nbağlantınızı gönderdik."}
              </Text>
            </View>

            {/* Button */}
            <View style={styles.buttonWrapper}>
              <CustomButton
                title="Devam Et"
                variant="active"
                style={{ width: "100%" }}
                textStyle={[
                  Typography.styles.h5Medium,
                  { color: "white", textAlign: "center" },
                ]}
                onPress={() => navigation.navigate("CreateNewPasswordScreen")}
              />
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topSafeArea: {
    flex: 0,
    backgroundColor: "#FFFFFF",
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "transparent",
  },
  gradientContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: moderateScale(16), // 16 px boşluk sağ-sol
    alignItems: "center", // içerikleri ortalar
    paddingBottom: verticalScale(40),
  },

  header: {
    paddingHorizontal: moderateScale(16),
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
    left: moderateScale(16),
    zIndex: 1,
  },
  backIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    flexShrink: 0,
    tintColor: Colors.neutral[500],
    marginLeft: 0,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-30),
  },
  logo: {
    width: moderateScale(width < 360 ? 40 : 60),
    height: moderateScale(width < 360 ? 70 : 90),
    flexShrink: 0,
    resizeMode: "contain",
  },
  content: {
    width: "100%", // içerik scroll ortalansın
  },
  textContainer: {
    width: "100%",
  },
  buttonWrapper: {
    width: "100%",
    marginTop: verticalScale(12),
  },
});

export default EmailSentSuccessMessage;
