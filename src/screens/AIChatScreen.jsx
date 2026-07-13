import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, { Path, Circle } from "react-native-svg";
import { palette } from "../constants/Colors";
import { scale, verticalScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";

// İkonlar
const CloseIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke={palette.gray500}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronDownIcon = () => (
  <Svg width={12} height={8} viewBox="0 0 12 8" fill="none">
    <Path
      d="M1.5 1.5L6 6L10.5 1.5"
      stroke={palette.gray600}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PlusIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5V19M5 12H19"
      stroke={palette.gray500}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SendIcon = () => (
  <Svg
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    style={{
      transform: [
        { rotate: "45deg" },
        { translateX: scale(-1.2) },
        { translateY: scale(1.2) },
      ],
    }}
  >
    <Path
      d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AIChatScreen = ({ route, navigation }) => {
  const { selectedBabyName, selectedBabyType } = route.params || {};
  const [inputText, setInputText] = useState("");
  const [usedMessages, setUsedMessages] = useState(0);
  const totalMessages = 15;
  const { user } = useAuth();
  const isPremium = true; // user?.isPremium || false;

  const percentage = totalMessages > 0 ? usedMessages / totalMessages : 0;
  const strokeRadius = 12;
  const strokeDasharray = 2 * Math.PI * strokeRadius;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * percentage);

  const displayName =
    selectedBabyType === "general" ? "Genel Soru" : selectedBabyName || "Bebek";

  return (
    <LinearGradient
      colors={palette.gradients.onboarding || ["#FFFFFF", "#FCEDF0"]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Üst Kısım (Header) */}
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            {/* Free Rozeti */}
            <LinearGradient
              colors={["#F4EAFF", "#FCEBFF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.badge}
            >
              <View style={styles.badgeContent}>
                <MaskedView
                  style={[
                    styles.badgeMaskedView,
                    { width: isPremium ? scale(60) : scale(30) },
                  ]}
                  maskElement={
                    <Text style={styles.badgeText}>
                      {isPremium ? "Premium" : "Free"}
                    </Text>
                  }
                >
                  <LinearGradient
                    colors={["#6481F6", "#EA7589"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                  />
                </MaskedView>
                <Image
                  source={require("../../assets/Star2.png")}
                  style={styles.badgeStar}
                />
              </View>
            </LinearGradient>

            {/* Bebek Dropdown / Adı */}
            <TouchableOpacity style={styles.dropdownButton} activeOpacity={0.7}>
              <Text style={styles.dropdownText}>{displayName}</Text>
              <ChevronDownIcon />
            </TouchableOpacity>
          </View>

          {/* Kapatma Butonu */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.navigate("Main")}
            activeOpacity={0.7}
          >
            <CloseIcon />
          </TouchableOpacity>
        </View>

        {/* Gövde - Karşılama Alanı */}
        <KeyboardAvoidingView
          style={styles.body}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? scale(10) : 0}
        >
          <View style={styles.welcomeContainer}>
            <View style={styles.welcomeTextWrapper}>
              <MaskedView
                style={styles.maskedView}
                maskElement={
                  <Text style={styles.welcomeText}>
                    Merhaba,{"\n"}bebeğinin gelişim{"\n"}yolculuğunda sana nasıl
                    {"\n"}yardımcı olabilirim?
                  </Text>
                }
              >
                <LinearGradient
                  colors={palette.gradients.gradient2 || ["#6481F6", "#EA7589"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.8 }}
                  style={{ flex: 1 }}
                />
              </MaskedView>
              <Image
                source={require("../../assets/Group512837.png")}
                style={styles.sparkleImage}
              />
            </View>
          </View>

          {/* Alt Kısım Paneli */}
          <View style={styles.footer}>
            {/* Kalan Hak Çubuğu */}
            {!isPremium && (
              <View style={styles.rightsBar}>
                <Text style={styles.rightsText}>
                  Bu ay için kalan sohbet hakkınız
                </Text>
                <View style={styles.rightsRight}>
                  <Text style={styles.rightsCount}>
                    {usedMessages}<Text style={styles.rightsTotal}>/{totalMessages}</Text>
                  </Text>
                  <Svg width={scale(26)} height={scale(26)} viewBox="0 0 30 30">
                    {/* Arka plan halkası - boş kısım */}
                    <Circle
                      cx="15"
                      cy="15"
                      r={strokeRadius}
                      stroke="#BCBCBC"
                      strokeWidth="2.5"
                      fill="none"
                    />
                    {/* İlerleme halkası - dolan kısım */}
                    {percentage > 0 && (
                      <Circle
                        cx="15"
                        cy="15"
                        r={strokeRadius}
                        stroke="#363F48"
                        strokeWidth="2.5"
                        fill="none"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform="rotate(-90 15 15)"
                      />
                    )}
                  </Svg>
                </View>
              </View>
            )}

            {/* Input Box */}
            <View style={styles.inputBox}>
              <TextInput
                style={styles.textInput}
                placeholder="Bana soru sor..."
                placeholderTextColor={palette.gray400 || "#A0A0A0"}
                value={inputText}
                onChangeText={setInputText}
                multiline={true}
              />
              <View style={styles.inputButtonsRow}>
                {/* Artı Butonu */}
                <TouchableOpacity style={styles.plusButton} activeOpacity={0.7}>
                  <PlusIcon />
                </TouchableOpacity>

                {/* Gönder Butonu */}
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    !inputText.trim() && styles.sendButtonDisabled,
                  ]}
                  activeOpacity={0.7}
                  disabled={!inputText.trim()}
                >
                  <LinearGradient
                    colors={
                      inputText.trim()
                        ? palette.gradients.gradient1 || ["#6781F5", "#54A2FE"]
                        : ["#B3C7FC", "#B3C7FC"]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.sendGradient}
                  >
                    <SendIcon />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  header: {
    width: "100%",
    height: verticalScale(60),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    position: "relative",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.03)",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: verticalScale(4),
  },
  badge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(2),
    borderRadius: scale(12),
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    fontSize: scale(11),
    fontFamily: "Montserrat-SemiBold",
    backgroundColor: "transparent",
  },
  badgeMaskedView: {
    width: scale(30),
    height: verticalScale(16),
  },
  badgeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(3),
  },
  badgeStar: {
    width: scale(10),
    height: scale(10),
    resizeMode: "contain",
  },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },
  dropdownText: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#363F48",
    lineHeight: scale(20),
    letterSpacing: -0.32,
  },
  closeButton: {
    position: "absolute",
    right: scale(20),
    bottom: verticalScale(1),
    padding: scale(6),
    justifyContent: "center",
    alignItems: "center",
  },
  body: {
    flex: 1,
    justifyContent: "space-between",
  },
  welcomeContainer: {
    flex: 1,
    paddingHorizontal: scale(24),
    justifyContent: "center",
    alignItems: "center",
  },
  welcomeTextWrapper: {
    position: "relative",
    width: "100%",
    paddingBottom: verticalScale(30),
  },
  maskedView: {
    width: "100%",
    height: verticalScale(170),
  },
  welcomeText: {
    fontSize: scale(24),
    fontFamily: "Montserrat-Bold",
    lineHeight: scale(34),
    backgroundColor: "transparent",
  },
  sparkleImage: {
    position: "absolute",
    right: scale(50),
    bottom: verticalScale(35),
    width: scale(28),
    height: scale(26.05),
    resizeMode: "contain",
  },
  footer: {
    paddingHorizontal: scale(24),
    paddingBottom: verticalScale(20),
    gap: verticalScale(12),
  },
  rightsBar: {
    width: "100%",
    height: verticalScale(40),
    backgroundColor: "#E8F1FF",
    borderColor: "#B3D4FF",
    borderWidth: 1.2,
    borderRadius: scale(20),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
  },
  rightsText: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#595959",
  },
  rightsRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },
  rightsCount: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Regular",
    color: "#363F48",
    lineHeight: scale(16),
    letterSpacing: -0.28,
  },
  rightsTotal: {
    color: "#BCBCBC",
  },
  inputBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
    gap: verticalScale(10),
  },
  textInput: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Regular",
    color: palette.gray800 || "#333333",
    maxHeight: verticalScale(100),
    textAlignVertical: "top",
    padding: 0,
  },
  inputButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.03)",
    paddingTop: verticalScale(8),
  },
  plusButton: {
    padding: scale(6),
    justifyContent: "center",
    alignItems: "center",
  },
  sendButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    overflow: "hidden",
  },
  sendGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    opacity: 0.9,
  },
});

export default AIChatScreen;
