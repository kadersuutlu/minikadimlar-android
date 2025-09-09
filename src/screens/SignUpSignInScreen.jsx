import React from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Logo from "../../assets/img/Vector.png";
import CustomButton from "../components/CustomButton";

const { width, height } = Dimensions.get("window");

const SignUpSignInScreen = ({ navigation }) => {
  const bgPrimary = Colors.background.primary;
  const textGray = Colors.neutral["600"];
  const whiteColor = Colors.neutral["0"];

  const handleSignUp = () => {
    // Kayıt ol navigasyonu
    navigation.navigate("SignUp");
  };

  const handleSignIn = () => {
    // Giriş yap navigasyonu
    navigation.navigate("SignIn");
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

        {/* Main Content */}
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logo} />
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            {/* Gradient Title */}
            <MaskedView
              style={{
                width: "100%",
                height: 50,
                alignItems: "center",
                marginBottom: 16,
              }}
              maskElement={
                <View
                  style={{
                    backgroundColor: "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                    height: 50,
                  }}
                >
                  <Text
                    style={[
                      Typography.styles.h1Semibold,
                      { textAlign: "center", color: "black" },
                    ]}
                  >
                    Hoş Geldiniz
                  </Text>
                </View>
              }
            >
              <LinearGradient
                colors={["#6481F6", "#EA7589"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  width: "100%",
                  height: 50,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={[
                    Typography.styles.h1Semibold,
                    { color: "black" },
                    { opacity: 0 },
                  ]}
                >
                  Hoş Geldiniz
                </Text>
              </LinearGradient>
            </MaskedView>
            <Text style={[Typography.styles.body1, styles.subtitle]}>
              Bebeğiniz büyürken, biz de sizin{"\n"}yol arkadaşınız olalım
            </Text>
          </View>

          {/* Buttons */}
          {/* Gradient Button */}
          <CustomButton
            title="Devam Et"
            variant="gradient1"
            onPress={handleSignUp}
            style={{
              marginTop: 24,
              width: "100%",
              alignSelf: "stretch",
              textAlign: "center",
            }}
          />
          <CustomButton
            title="Giriş Yap"
            variant="outlineGradient"
            onPress={handleSignIn}
            style={{
              marginTop: 24,
              width: "100%",
              alignSelf: "stretch",
              textAlign: "center",
            }}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  // Logo
  logoContainer: {
    alignItems: "center",
    marginBottom: height * 0.15,
  },
  logo: {
    width: 180,
    height: 235,
    resizeMode: "contain",
  },

  // Text Content
  textContainer: {
    alignItems: "center",
    marginBottom: height * 0.1,
  },
  titleMask: {
    marginBottom: 16,
    height: 50,
    justifyContent: "center",
  },
  maskContainer: {
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    height: 50,
  },
  titleText: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    color: "black",
  },
  titleGradient: {
    width: "100%", // Mask ile aynı genişlik
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    textAlign: "center",
    lineHeight: 24,
    color: "#4D4D4D",
  },
});

export default SignUpSignInScreen;
