import React, { useState, useRef } from "react";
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
  TouchableWithoutFeedback,
  ScrollView,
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

const ChevronUpIcon = () => (
  <Svg width={12} height={8} viewBox="0 0 12 8" fill="none">
    <Path
      d="M10.5 6.5L6 2L1.5 6.5"
      stroke={palette.gray600}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckIcon = () => (
  <Svg width={14} height={10} viewBox="0 0 14 10" fill="none">
    <Path
      d="M1.5 5L5 8.5L12.5 1"
      stroke="#6481F6"
      strokeWidth={2}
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
  const [usedMessages, setUsedMessages] = useState(15); // Test için başlangıçta haklar bitik yapıldı
  const totalMessages = 15;
  const { user, babies = [] } = useAuth();
  const isPremium = (user?.isPremium || false) && user?.subscriptionStatus !== "expired";

  // Yerel seçili bebek ve dropdown durumları
  const [currentBabyName, setCurrentBabyName] = useState(
    selectedBabyName || "Bebek",
  );
  const [currentBabyType, setCurrentBabyType] = useState(
    selectedBabyType || "general",
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const scrollViewRef = useRef(null);

  const percentage = totalMessages > 0 ? usedMessages / totalMessages : 0;
  const strokeRadius = 12;
  const strokeDasharray = 2 * Math.PI * strokeRadius;
  const strokeDashoffset = strokeDasharray - strokeDasharray * percentage;
  const isLowOnRights = totalMessages - usedMessages <= 3;

  const displayName =
    currentBabyType === "general" ? "Genel Sohbet" : currentBabyName || "Bebek";

  const handleSelectBaby = (name, type) => {
    setCurrentBabyName(name);
    setCurrentBabyType(type);
    setIsDropdownOpen(false);
  };

  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessageId = Math.random().toString();
    const newMsg = {
      id: userMessageId,
      text: inputText.trim(),
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setUsedMessages((prev) => Math.min(prev + 1, totalMessages));
    setIsTyping(true);

    // AI cevabını simüle et
    setTimeout(() => {
      const aiMessageId = Math.random().toString();
      const aiMsg = {
        id: aiMessageId,
        text: "Bebeklerde gece uyanmaları genellikle gelişimsel bir sürecin parçasıdır. İşte süreci kolaylaştıracak kısa ipuçları:\n\n• Rutin Oluşturun: Her akşam aynı saatte banyo, masaj veya kitap gibi sakin aktivitelerle uykuya hazırlık yapın.\n\n• Uyku Ortamı: Odanın karanlık, sessiz ve ideal sıcaklıkta (20-22°C) olduğundan emin olun.\n\n• Düşük Etkileşim: Gece uyandığında ışığı açmadan ve fazla konuşmadan ihtiyaçlarını giderin ki tekrar uykuya geçmesi kolaylaşsın.\n\n• Hemen Müdahale Etmeyin: Kendi kendine dalmayı öğrenmesi için mızmızlandığında birkaç dakika bekleyip gözlemleyin.",
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 2500);
  };

  return (
    <LinearGradient
      colors={palette.gradients.onboarding || ["#FFFFFF", "#FCEDF0"]}
      style={styles.container}
    >
      {isDropdownOpen && (
        <TouchableWithoutFeedback onPress={() => setIsDropdownOpen(false)}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
      )}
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
            <TouchableOpacity
              style={styles.dropdownButton}
              activeOpacity={0.7}
              onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <Text style={styles.dropdownText}>{displayName}</Text>
              {isDropdownOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </TouchableOpacity>

            {/* Dropdown Seçenek Kutusu */}
            {isDropdownOpen && (
              <View style={styles.dropdownContainer}>
                {/* Bebekler listesi */}
                {babies.map((baby, index) => {
                  const isSelected =
                    currentBabyType === "baby" && currentBabyName === baby.name;
                  return (
                    <TouchableOpacity
                      key={baby.id || index}
                      style={styles.dropdownItem}
                      onPress={() => handleSelectBaby(baby.name, "baby")}
                      activeOpacity={0.7}
                    >
                      <View style={styles.checkWrapper}>
                        {isSelected && <CheckIcon />}
                      </View>
                      <Text
                        style={[
                          styles.dropdownItemText,
                          isSelected && styles.selectedItemText,
                        ]}
                      >
                        {baby.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                {/* Genel Sohbet ayracı */}
                {babies.length > 0 && <View style={styles.dropdownDivider} />}

                {/* Genel Sohbet seçeneği */}
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => handleSelectBaby("Genel Sohbet", "general")}
                  activeOpacity={0.7}
                >
                  <View style={styles.checkWrapper}>
                    {currentBabyType === "general" && <CheckIcon />}
                  </View>
                  <Text
                    style={[
                      styles.dropdownItemText,
                      currentBabyType === "general" && styles.selectedItemText,
                    ]}
                  >
                    Genel Sohbet
                  </Text>
                </TouchableOpacity>
              </View>
            )}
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
          {messages.length === 0 ? (
            <View style={styles.welcomeContainer}>
              <View style={styles.welcomeTextWrapper}>
                <MaskedView
                  style={styles.maskedView}
                  maskElement={
                    <Text style={styles.welcomeText}>
                      {currentBabyType === "general"
                        ? `Merhaba,\nsana nasıl\nyardımcı olabilirim?`
                        : `Merhaba,\n${currentBabyName} bebeğin gelişim\nyolculuğunda sana nasıl\nyardımcı olabilirim?`}
                    </Text>
                  }
                >
                  <LinearGradient
                    colors={
                      palette.gradients.gradient2 || ["#6481F6", "#EA7589"]
                    }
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
          ) : (
            <ScrollView
              style={styles.chatList}
              contentContainerStyle={styles.chatListContent}
              showsVerticalScrollIndicator={false}
              ref={scrollViewRef}
              onContentSizeChange={() =>
                scrollViewRef.current?.scrollToEnd({ animated: true })
              }
            >
              {messages.map((item) => {
                const isUser = item.sender === "user";
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.messageRow,
                      isUser ? styles.userRow : styles.aiRow,
                    ]}
                  >
                    {isUser ? (
                      <LinearGradient
                        colors={["#D6E4FF", "#FDE0FF"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.userBubble}
                      >
                        <Text style={styles.messageText}>{item.text}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.aiBubble}>
                        <Text style={styles.messageText}>{item.text}</Text>
                      </View>
                    )}
                  </View>
                );
              })}

              {/* AI Yazıyor Göstergesi */}
              {isTyping && (
                <View style={[styles.messageRow, styles.aiRow]}>
                  <View style={styles.typingContainer}>
                    <View style={styles.typingDot} />
                    <View style={[styles.typingDot, styles.typingDotMiddle]} />
                    <View style={styles.typingDot} />
                  </View>
                </View>
              )}
            </ScrollView>
          )}

          {/* Alt Kısım Paneli */}
          <View style={styles.footer}>
            {/* Kalan Hak Çubuğu */}
            {!isPremium &&
              (usedMessages >= totalMessages ? (
                <View style={styles.proCard}>
                  <View style={styles.proCardLeft}>
                    <MaskedView
                      style={styles.proTitleMaskedView}
                      maskElement={
                        <Text style={styles.proCardTitle}>
                          Minik Adımlar Pro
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
                    <Text style={styles.proCardSubText}>
                      Ücretsiz sohbet hakkınızın{"\n"}yenilenme tarihi 5
                      Haziran, 2026
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.upgradeButton}
                    activeOpacity={0.8}
                    onPress={() => console.log("Yükselt tıklandı")}
                  >
                    <Text style={styles.upgradeButtonText}>Yükselt</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View
                  style={[
                    styles.rightsBar,
                    isLowOnRights && {
                      backgroundColor: "#FCE8E6",
                      borderColor: "#E8877D",
                    },
                  ]}
                >
                  <Text style={styles.rightsText}>
                    Bu ay için kalan sohbet hakkınız
                  </Text>
                  <View style={styles.rightsRight}>
                    <Text style={styles.rightsCount}>
                      {usedMessages}
                      <Text style={styles.rightsTotal}>/{totalMessages}</Text>
                    </Text>
                    <Svg
                      width={scale(26)}
                      height={scale(26)}
                      viewBox="0 0 30 30"
                    >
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
              ))}

            {/* Input Box */}
            <View style={styles.inputBox}>
              <TextInput
                style={styles.textInput}
                placeholder="Bana soru sor..."
                placeholderTextColor={palette.gray400 || "#A0A0A0"}
                value={inputText}
                onChangeText={setInputText}
                multiline={true}
                onSubmitEditing={handleSendMessage}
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
                  onPress={handleSendMessage}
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
    gap: verticalScale(15),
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
    borderRadius: scale(10),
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
  dropdownContainer: {
    position: "absolute",
    top: verticalScale(40),
    width: scale(180),
    backgroundColor: palette.white,
    borderRadius: scale(12),
    borderWidth: 1.0,
    borderColor: "rgba(0,0,0,0.05)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 9999,
    paddingVertical: verticalScale(4),
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
  },
  checkWrapper: {
    width: scale(20),
    justifyContent: "center",
    alignItems: "flex-start",
  },
  dropdownItemText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Regular",
    color: "#363F48",
  },
  selectedItemText: {
    fontFamily: "Montserrat-Medium",
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: verticalScale(2),
  },
  chatList: {
    flex: 1,
    width: "100%",
  },
  chatListContent: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    gap: verticalScale(12),
  },
  messageRow: {
    width: "100%",
    flexDirection: "row",
    marginVertical: verticalScale(4),
  },
  userRow: {
    justifyContent: "flex-end",
  },
  aiRow: {
    justifyContent: "flex-start",
  },
  userBubble: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(16),
    borderRadius: scale(16),
    borderBottomRightRadius: scale(4),
    maxWidth: "80%",
  },
  aiBubble: {
    backgroundColor: "#FFFFFF",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(16),
    borderRadius: scale(16),
    borderBottomLeftRadius: scale(4),
    maxWidth: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  messageText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Regular",
    color: "#363F48",
    lineHeight: scale(20),
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(16),
  },
  typingDot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "#D0D0D0",
  },
  typingDotMiddle: {
    opacity: 0.6,
  },
  proCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderColor: "rgba(0,0,0,0.05)",
    borderWidth: 1.2,
    borderRadius: scale(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  proCardLeft: {
    flex: 1,
    gap: verticalScale(4),
  },
  proTitleMaskedView: {
    height: verticalScale(20),
    width: scale(150),
  },
  proCardTitle: {
    fontSize: scale(15),
    fontFamily: "Montserrat-Bold",
    backgroundColor: "transparent",
  },
  proCardSubText: {
    fontSize: scale(11),
    fontFamily: "Montserrat-Regular",
    color: "#595959",
    lineHeight: scale(16),
  },
  upgradeButton: {
    backgroundColor: "#000000",
    borderRadius: scale(16),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(6),
    justifyContent: "center",
    alignItems: "center",
    transform: [{ translateY: verticalScale(-12) }],
  },
  upgradeButtonText: {
    color: "#FFFFFF",
    fontSize: scale(12),
    fontFamily: "Montserrat-SemiBold",
  },
});

export default AIChatScreen;
