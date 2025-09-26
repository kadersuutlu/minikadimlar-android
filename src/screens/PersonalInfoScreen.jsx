import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Notification from "../../assets/icons/Notification.svg";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const PersonalInfoScreen = () => {
  const navigation = useNavigation();
  const { user, updateUser } = useAuth();

  // State'leri AuthContext'teki user bilgileri ile initialize et
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [number, setNumber] = useState(user?.phone || "");

  // user değiştiğinde state'leri güncelle
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setNumber(user.phone || "+90"); // Boşsa +90 default
    }
  }, [user]);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const formatPhoneNumber = (value) => {
    // Sadece rakamları al
    const numbers = value.replace(/\D/g, "");

    // +90 ile başlat ve maksimum 13 karakter (90 + 10 digit)
    if (numbers.length === 0) {
      return "+90";
    }

    // +90 ekleme işlemi
    const cleanNumbers = numbers.startsWith("90") ? numbers.slice(2) : numbers;

    if (cleanNumbers.length <= 10) {
      return `+90${cleanNumbers}`;
    }

    // 10 haneden fazla ise kısalt
    return `+90${cleanNumbers.slice(0, 10)}`;
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "number") setNumber(value);
  };

  const handlePhoneChange = (value) => {
    const formatted = formatPhoneNumber(value);
    handleChange("number", formatted);
  };

  const isFormValid = () => {
    return name.trim() && email.trim() && emailRegex.test(email);
    // telefon kontrol edilmiyor
  };
  const handleSubmit = async () => {
    if (!isFormValid()) {
      alert("Lütfen formdaki hataları düzeltin.");
      return;
    }

    try {
      const updatedUser = {
        ...user,
        name,
        email,
        phone: number,
        updatedAt: new Date().toISOString(),
      };

      await updateUser(updatedUser);
      console.log("Güncellenmiş bilgiler:", updatedUser);
      alert("Bilgileriniz başarıyla güncellendi!");
      navigation.goBack();
    } catch (error) {
      console.error("Güncelleme hatası:", error);
      alert("Bilgiler güncellenirken bir hata oluştu.");
    }
  };

  const handleBackPress = () => navigation.goBack();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} style={styles.arrowleftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={[Typography.styles.h5Semibold, styles.title]}>
                Kişisel Bilgilerim
              </Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationfillIcon}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <CustomInput
              label="Ad Soyad"
              value={name}
              onChangeText={(t) => handleChange("name", t)}
              required
              labelStyle={[Typography.styles.labelMedium, { color: "#5E656D" }]}
              inputContainerStyle={styles.defaultInputBorder}
            />
          </View>

          <View style={styles.inputContainer}>
            <CustomInput
              label="E-Mail"
              value={email}
              onChangeText={(t) => handleChange("email", t)}
              keyboardType="email-address"
              required
              labelStyle={[Typography.styles.labelMedium, { color: "#5E656D" }]}
              inputContainerStyle={[
                styles.defaultInputBorder,
                !emailRegex.test(email) &&
                  email.length > 0 && { borderColor: "#D03E3E" },
              ]}
            />
          </View>

          <View style={styles.inputContainer}>
            <CustomInput
              label="Telefon Numarası"
              value={number}
              onChangeText={handlePhoneChange}
              keyboardType="numeric"
              labelStyle={[Typography.styles.labelMedium, { color: "#5E656D" }]}
              inputContainerStyle={styles.defaultInputBorder}
            />
          </View>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            title="Kaydet"
            variant="variant5"
            onPress={handleSubmit}
            style={styles.submitButton}
            textStyle={styles.buttonText}
          />

          <View style={styles.gradientBorderWrapper}>
            <LinearGradient
              colors={["#6781F5", "#54A2FE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBorder}
            >
              <CustomButton
                title="Vazgeç"
                variant="off"
                onPress={handleBackPress}
                style={styles.gradientBorderButton}
                textStyle={[styles.buttonText, { color: "#469bfcff" }]}
              />
            </LinearGradient>
          </View>
        </View>
      </SafeAreaView>

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default PersonalInfoScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    height: moderateScale(140) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-60),
  },
  title: {
    color: "#3A3A3A",
  },
  arrowleftIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  notificationfillIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  formContainer: {
    paddingHorizontal: 16,
    marginTop: moderateScale(56),
  },
  inputContainer: {
    marginBottom: moderateScale(16),
  },
  defaultInputBorder: {
    borderColor: "#AFB2B6",
    borderWidth: 0.5,
    borderRadius: 8,
    backgroundColor: "white",
  },
  bottomContainer: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: 16,
  },
  bottomButtonsContainer: {
    paddingVertical: moderateScale(16),
    gap: moderateScale(16),
  },
  submitButton: {
    width: "100%",
  },
  buttonText: {
    ...Typography.styles.h5Medium,
    color: "white",
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: 24,
    padding: 0.5, // Border kalınlığı
  },
  gradientBorderButton: {
    backgroundColor: "white",
    borderRadius: 23.5, // Ana border'dan 0.5px daha az
    margin: 0,
    borderTopWidth: 2,
    borderBottomWidth: 1,
  },
});
