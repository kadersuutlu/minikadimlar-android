import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/arrow-left.png";
import Logo from "../../assets/img/Vector.png";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

const EmailSentSuccessMessage = () => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <LinearGradient
      colors={["#FFFFFF", "#FCEDF0"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Image source={ArrowLeft} style={styles.backIcon} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logo} />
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
              <Text style={[Typography.styles.h5Medium, styles.title]}>
                Şifre Yenileme Bağlantınızı {"\n"}Gönderdik
              </Text>
              <Text style={[Typography.styles.body3, styles.subtitle]}>
                zynp@gmail.com mail adresinize şifre yenileme {"\n"}bağlantınızı
                gönderdik.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <View style={styles.buttonWrapper}>
                <CustomButton
                  title="Devam Et"
                  variant="active"
                  style={{ width: "100%" }}
                  textStyle={[Typography.styles.h5Medium, { color: "white" }]}
                  onPress={() => navigation.navigate("CreateNewPasswordScreen")}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default EmailSentSuccessMessage;

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },

  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: 24,
    zIndex: 1,
  },
  backIcon: {
    width: 24,
    height: 24,
    flexShrink: 0,
    tintColor: Colors.neutral[700],
    marginLeft: 16,
  },
  logoContainer: { alignItems: "center", justifyContent: "center" },
  logo: {
    width: 80,
    height: 100,
    flexShrink: 0,
    resizeMode: "contain",
    marginBottom: 42,
  },

  // Content
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  textContainer: {
    marginLeft: 16,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 108,
  },
  formContainer: {
    marginLeft: 16, // input + buton aynı hizadan başlıyor
  },
  buttonWrapper: {
    marginTop: 24,
  },
});
