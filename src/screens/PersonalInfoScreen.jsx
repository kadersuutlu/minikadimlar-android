// screens/PersonalInfoScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";

const PersonalInfoScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { user, updateUser } = useAuth();

  // Form states
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [number, setNumber] = useState(user?.phone || "");

  // Update states when user changes
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setNumber(user.phone || "+90");
    }
  }, [user]);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");

    if (numbers.length === 0) {
      return "+90";
    }

    const cleanNumbers = numbers.startsWith("90") ? numbers.slice(2) : numbers;

    if (cleanNumbers.length <= 10) {
      return `+90${cleanNumbers}`;
    }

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

  // Variant belirleme
  const getNameVariant = () => {
    if (name.length > 0) return "filled";
    return "empty";
  };

  const getEmailVariant = () => {
    if (!emailRegex.test(email) && email.length > 0) return "error";
    if (email.length > 0) return "filled";
    return "empty";
  };

  const getPhoneVariant = () => {
    if (number.length > 3) return "filled"; // +90'dan uzunsa
    return "empty";
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={[
          styles.gradientContainer,
          { height: moderateScale(140) + (Platform.OS === "ios" ? 44 : 24) },
        ]}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>Kişisel Bilgilerim</Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationIcon}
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
          <CustomInput
            variant="clicked"
            label="Ad Soyad*"
            value={name}
            onChangeText={(t) => handleChange("name", t)}
            style={styles.inputSpacing}
          />

          <CustomInput
            variant="clicked"
            label="E-Mail*"
            value={email}
            onChangeText={(t) => handleChange("email", t)}
            keyboardType="email-address"
            helperText={
              !emailRegex.test(email) && email.length > 0
                ? "Geçerli bir e-mail adresi girin."
                : ""
            }
            style={styles.inputSpacing}
          />

          <CustomInput
            variant="clicked"
            label="Telefon Numarası"
            value={number}
            onChangeText={handlePhoneChange}
            keyboardType="numeric"
          />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            title="Kaydet"
            variant="active"
            onPress={handleSubmit}
            style={styles.submitButton}
            textStyle={styles.buttonText}
          />

          <View style={styles.gradientBorderWrapper}>
            <LinearGradient
              colors={palette.gradients.gradient1}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBorder}
            >
              <CustomButton
                title="Vazgeç"
                variant="off"
                onPress={handleBackPress}
                style={styles.gradientBorderButton}
                textStyle={styles.cancelButtonText}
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
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },

  // Header - ProfileScreen ile aynı
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: moderateScale(30),
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
    borderColor: palette.gray500,
    borderWidth: 1.5,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Form
  formContainer: {
    paddingHorizontal: scale(16),
    marginTop: moderateScale(56),
  },
  inputSpacing: {
    marginBottom: moderateScale(16),
  },

  // Bottom Buttons
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: scale(16),
  },
  bottomButtonsContainer: {
    paddingVertical: moderateScale(16),
    gap: moderateScale(16),
  },
  submitButton: {
    width: "100%",
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: scale(24),
    padding: 0.5,
  },
  gradientBorderButton: {
    backgroundColor: palette.white,
    borderRadius: scale(23.5),
    margin: 0,
    borderWidth: 0.5,
    borderColor: palette.gradients.gradient1,
  },
  cancelButtonText: {
    ...TextStyles.h6Medium,
    color: palette.blue500,
    textAlign: "center",
  },
});
