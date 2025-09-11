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
              Bebeğiniz büyürken, biz de sizin yol {"\n"} arkadaşınız olalım
            </Text>
          </View>

          {/* Buttons */}
          {/* Gradient Button */}
          <CustomButton
            title="Kayıt Ol"
            variant="active"
            onPress={handleSignUp}
            style={{
              marginTop: 24,
              width: "100%",
              alignSelf: "stretch",
              textAlign: "center",
            }}
            textStyle={[Typography.styles.h5Medium, { color: "white" }]}
          />
          <View style={{ marginTop: 24, width: "100%", position: "relative" }}>
            <CustomButton
              title="Giriş Yap"
              variant="variant4"
              onPress={handleSignIn}
              style={{
                width: "100%",
                alignSelf: "stretch",
              }}
              textStyle={[
                Typography.styles.h5Medium,
                {
                  color: "white",
                  textAlign: "center",
                  textAlignVertical: "center",
                },
              ]}
            />
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                justifyContent: "center",
                alignItems: "center",
                pointerEvents: "none",
              }}
            >
              <MaskedView
                style={{ flexDirection: "row" }}
                maskElement={
                  <View style={{ backgroundColor: "transparent" }}>
                    <Text
                      style={[
                        Typography.styles.h5Medium,
                        {
                          color: "black",
                          textAlign: "center",
                        },
                      ]}
                    >
                      Giriş Yap
                    </Text>
                  </View>
                }
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1 }}
                >
                  <Text
                    style={[
                      Typography.styles.h5Medium,
                      {
                        opacity: 0,
                        textAlign: "center",
                      },
                    ]}
                  >
                    Giriş Yap
                  </Text>
                </LinearGradient>
              </MaskedView>
            </View>
          </View>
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
    marginTop: 80, // Logoyu daha yukarı taşımak için azaltıldı (116'dan 80'e)
    flex: 1,
    zIndex: 2,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  // Logo
  logoContainer: {
    alignItems: "center",
    marginBottom: 40, // Logo ile text arasındaki mesafeyi azalttık (62'den 40'a)
  },
  logo: {
    width: 180,
    height: 235,
    resizeMode: "contain",
  },

  // Text Content
  textContainer: {
    alignItems: "center",
    marginBottom: height * 0.15, // Text ile butonlar arasındaki mesafeyi büyük ölçüde artırdık (0.01'den 0.15'e)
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
