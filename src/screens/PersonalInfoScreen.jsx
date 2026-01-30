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
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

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
  const { user, updateUserProfile, fetchUserProfile } = useAuth();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // ✅ BOŞ BAŞLASIN
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // ✅ Telefon formatla
  const formatPhoneNumber = (value) => {
    // Sadece rakamları al
    const numbers = value.replace(/\D/g, "");

    // Boşsa boş dön
    if (numbers.length === 0) {
      return "";
    }

    // +90 ile başlamazsa ekle
    if (!value.startsWith("+90")) {
      return `+90${numbers}`;
    }

    // Maksimum 13 karakter (+90 + 10 rakam)
    if (numbers.length > 12) {
      return `+90${numbers.slice(0, 10)}`;
    }

    return value;
  };

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setInitialLoading(true);
      console.log("👤 Kullanıcı bilgileri yükleniyor...");

      const result = await fetchUserProfile();

      if (result.success && result.user) {
        setName(result.user.name || "");
        setEmail(result.user.email || "");
        // ✅ Telefon her zaman BOŞ
        setPhone("");
        console.log("✅ Kullanıcı bilgileri yüklendi:", result.user);
      } else {
        if (user) {
          setName(user.name || "");
          setEmail(user.email || "");
          setPhone(""); // ✅ BOŞ
          console.log("⚠️ Backend'den çekilemedi, context'ten alındı");
        }
      }
    } catch (error) {
      console.error("❌ Kullanıcı bilgileri yükleme hatası:", error);
      if (user) {
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(""); // ✅ BOŞ
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "phone") {
      // Telefonu formatla
      setPhone(formatPhoneNumber(value));
    }
  };

  const isFormValid = () => {
    return (
      name.trim() !== "" &&
      email.trim() !== "" &&
      emailRegex.test(email) &&
      (name !== user?.name || email !== user?.email) // ✅ Telefon kontrolü YOK (backend'e gönderilmeyecek)
    );
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      Alert.alert("Hata", "Lütfen formdaki hataları düzeltin.");
      return;
    }

    setLoading(true);

    try {
      console.log("💾 Profil güncelleniyor...");

      // ✅ Sadece name ve email gönder (telefon GÖNDERİLMEZ)
      const result = await updateUserProfile({
        name: name.trim(),
        email: email.trim(),
      });

      if (result.success) {
        console.log("✅ Profil başarıyla güncellendi:", result.user);
        Alert.alert("Başarılı", "Bilgileriniz başarıyla güncellendi!", [
          {
            text: "Tamam",
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        console.error("❌ Profil güncelleme hatası:", result.error);
        Alert.alert(
          "Hata",
          result.error || "Bilgiler güncellenirken bir hata oluştu.",
        );
      }
    } catch (error) {
      console.error("❌ Güncelleme catch hatası:", error);
      Alert.alert("Hata", "Bilgiler güncellenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackPress = () => navigation.goBack();

  if (initialLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }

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
            editable={!loading}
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
            editable={!loading}
          />

          {/* ✅ Telefon Input - Düzenlenebilir, Boş */}
          <CustomInput
            variant="clicked"
            label="Telefon Numarası"
            placeholder="+90"
            value={phone}
            onChangeText={(t) => handleChange("phone", t)}
            keyboardType="phone-pad"
            editable={!loading} // ✅ DÜZENLENEBİLİR
            style={styles.inputSpacing}
          />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            title={loading ? "Kaydediliyor..." : "Kaydet"}
            variant={isFormValid() && !loading ? "active" : "disabled"}
            onPress={handleSubmit}
            disabled={!isFormValid() || loading}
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
                disabled={loading}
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
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray400,
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: VerticalSpacing.lg,
  },

  // Header
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: VerticalSpacing["2xl"],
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
    paddingHorizontal: HorizontalSpacing.md,
    marginTop: VerticalSpacing["4xl"],
  },
  inputSpacing: {
    marginBottom: VerticalSpacing.md,
  },

  // Bottom Buttons
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
  },
  bottomButtonsContainer: {
    paddingVertical: VerticalSpacing.md,
    gap: Gap.md,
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
