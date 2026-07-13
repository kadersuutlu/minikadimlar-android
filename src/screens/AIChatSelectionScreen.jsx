import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, { Path } from "react-native-svg";
import { useAuth } from "../context/AuthContext";
import CustomButton from "../components/CustomButton";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { scale, verticalScale } from "../utils/responsive";

// İkon Bileşenleri
const CloseIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke={palette.gray500}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#FFFFFF"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AIChatSelectionScreen = ({ navigation }) => {
  const { babies } = useAuth();
  const [selectedOption, setSelectedOption] = useState(null);

  const babiesList = babies || [];

  // Seçenekleri oluştur (Bebekler + Genel Soru)
  const options = [
    ...babiesList.map((baby) => ({
      id: `baby_${baby.id}`,
      name: baby.name,
      type: "baby",
      data: baby,
    })),
    {
      id: "general_question",
      name: "Genel Soru",
      type: "general",
    },
  ];

  const handleSelectOption = (optionId) => {
    setSelectedOption(optionId);
  };

  const handleContinue = () => {
    if (selectedOption) {
      const selected = options.find((opt) => opt.id === selectedOption);
      navigation.navigate("AIChat", {
        selectedBabyName: selected.name,
        selectedBabyType: selected.type,
      });
    }
  };

  return (
    <LinearGradient
      colors={palette.gradients.onboarding || ["#FFFFFF", "#FCEDF0"]}
      style={styles.gradientContainer}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Kapatma Butonu */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <CloseIcon />
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          {/* Başlık ve Sparkles */}
          <View style={styles.titleContainer}>
            <View style={styles.titleWrapper}>
              <MaskedView
                style={styles.maskedView}
                maskElement={
                  <Text style={styles.titleText}>
                    Kim için soru sormak istiyorsunuz?
                  </Text>
                }
              >
                <LinearGradient
                  colors={palette.gradients.gradient2 || ["#6481F6", "#EA7589"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{ flex: 1 }}
                />
              </MaskedView>
              <View style={styles.sparkleWrapper}>
                <Image
                  source={require("../../assets/Group512837.png")}
                  style={styles.sparkleImage}
                />
              </View>
            </View>
          </View>

          {/* Seçenek Listesi */}
          <View style={styles.optionsList}>
            {options.map((option) => {
              const isSelected = selectedOption === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    isSelected && styles.optionCardSelected,
                  ]}
                  onPress={() => handleSelectOption(option.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.optionText}>{option.name}</Text>
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected && <CheckIcon />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Devam Et Butonu */}
        <View style={styles.footerContainer}>
          <CustomButton
            title="Devam Et"
            onPress={handleContinue}
            disabled={selectedOption === null}
            variant={selectedOption !== null ? "active" : "disabled"}
            fullWidth={true}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  headerRow: {
    width: "100%",
    alignItems: "flex-end",
    paddingHorizontal: scale(20),
    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight + scale(10)
        : scale(10),
  },
  closeButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: scale(24),
    justifyContent: "center",
  },
  titleContainer: {
    marginBottom: verticalScale(32),
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    position: "relative",
    width: "100%",
  },
  maskedView: {
    width: "85%",
    height: verticalScale(75),
  },
  titleText: {
    fontSize: scale(24),
    fontFamily: "Montserrat-Bold",
    lineHeight: scale(34),
    backgroundColor: "transparent",
  },
  sparkleWrapper: {
    position: "absolute",
    left: scale(245),
    bottom: verticalScale(8),
  },
  sparkleImage: {
    width: scale(28),
    height: scale(26.05),
    resizeMode: "contain",
  },
  optionsList: {
    width: "100%",
    gap: verticalScale(16),
  },
  optionCard: {
    width: "100%",
    height: verticalScale(60),
    backgroundColor: "#FAFAFA",
    borderRadius: scale(30),
    borderWidth: 1.0,
    borderColor: "rgba(0, 0, 0, 0.05)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 1,
  },
  optionCardSelected: {
    backgroundColor: "#FAFAFA",
    borderColor: "#6781F5",
    borderWidth: 1.2,
    shadowOpacity: 0.04,
  },
  optionText: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: palette.gray700 || "#2C3E50",
  },
  radioCircle: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    borderWidth: 1.0,
    borderColor: palette.gray300 || "#CCCCCC",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  radioCircleSelected: {
    borderColor: "#6781F5",
    backgroundColor: "#6781F5",
  },
  footerContainer: {
    paddingHorizontal: scale(24),
    paddingBottom: verticalScale(20),
  },
});

export default AIChatSelectionScreen;
