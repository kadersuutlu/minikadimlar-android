// screens/PersonalInfoScreen.js
// ✅ FIX: Email değiştirildiğinde kullanıcı uyarılır ve oturum kapatılır
//         (Backend email claim'i değişince mevcut token geçersiz sayıyor)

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
  const {
    user,
    updateUserProfile,
    fetchUserProfile,
    logout,
    getUnreadNotificationCount,
  } = useAuth();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [originalName, setOriginalName] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");
  const [originalPhone, setOriginalPhone] = useState("");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length === 0) return "";
    if (!value.startsWith("+90")) return `+90${numbers}`;
    if (numbers.length > 12) return `+90${numbers.slice(2, 12)}`;
    return value;
  };

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setInitialLoading(true);
      const result = await fetchUserProfile();

      if (result.success && result.user) {
        const fetchedName = result.user.name || "";
        const fetchedEmail = result.user.email || "";
        const fetchedPhone = result.user.phone || "";

        setName(fetchedName);
        setEmail(fetchedEmail);
        setPhone(fetchedPhone);
        setOriginalName(fetchedName);
        setOriginalEmail(fetchedEmail);
        setOriginalPhone(fetchedPhone);
      } else if (user) {
        const fallbackName = user.name || "";
        const fallbackEmail = user.email || "";
        const fallbackPhone = user.phone || "";

        setName(fallbackName);
        setEmail(fallbackEmail);
        setPhone(fallbackPhone);
        setOriginalName(fallbackName);
        setOriginalEmail(fallbackEmail);
        setOriginalPhone(fallbackPhone);
      }
    } catch (error) {
      console.error("❌ Kullanıcı bilgileri yükleme hatası:", error);
      if (user) {
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
        setOriginalName(user.name || "");
        setOriginalEmail(user.email || "");
        setOriginalPhone(user.phone || "");
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "phone") setPhone(formatPhoneNumber(value));
  };

  const isFormValid = () => {
    const nameValid = name.trim() !== "";
    const emailValid = email.trim() !== "" && emailRegex.test(email);
    const anyFieldChanged =
      name !== originalName ||
      email !== originalEmail ||
      phone !== originalPhone;
    return nameValid && emailValid && anyFieldChanged;
  };

  const performUpdate = async (willLogout) => {
    setLoading(true);
    try {
      const updateData = {
        name: name.trim(),
        email: email.trim(),
      };
      if (phone !== originalPhone) {
        updateData.phone = phone.trim();
      }

      const result = await updateUserProfile(updateData);

      if (result.success) {
        if (willLogout) {
          // ✅ FIX: Email değişti → logout + navigation stack'i sıfırla
          await logout();
          navigation.reset({ index: 0, routes: [{ name: "SignIn" }] });
        } else {
          Alert.alert("Başarılı", "Bilgileriniz başarıyla güncellendi!", [
            {
              text: "Tamam",
              onPress: () => navigation.goBack(),
            },
          ]);
        }
      } else {
        // ✅ FIX: Email değişince backend 401 dönebilir (token geçersiz)
        // Bu durumda da logout yap — kullanıcı yeni email ile giriş yapacak
        if (willLogout) {
          await logout();
          navigation.reset({ index: 0, routes: [{ name: "SignIn" }] });
        } else {
          Alert.alert(
            "Hata",
            result.error || "Bilgiler güncellenirken bir hata oluştu.",
          );
        }
      }
    } catch (error) {
      console.error("❌ Güncelleme catch hatası:", error);
      Alert.alert("Hata", "Bilgiler güncellenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      Alert.alert("Hata", "Lütfen formdaki hataları düzeltin.");
      return;
    }

    const emailChanged = email.trim() !== originalEmail;

    // ✅ FIX: Email değişiyorsa önce uyar, onay alınca güncelle + logout
    if (emailChanged) {
      Alert.alert(
        "E-posta Değişikliği",
        "E-posta adresinizi değiştirirseniz mevcut oturumunuz sonlandırılacak ve yeni e-posta adresinizle tekrar giriş yapmanız gerekecektir. Devam etmek istiyor musunuz?",
        [
          { text: "İptal", style: "cancel" },
          { text: "Devam Et", onPress: () => performUpdate(true) },
        ],
      );
      return;
    }

    performUpdate(false);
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
              <Text
                testID="personal_info_title"
                accessibilityLabel="personal_info_title"
                style={styles.title}
              >
                Kişisel Bilgilerim
              </Text>
            </View>
            <View style={{ position: "relative" }}>
              <Notification width={scale(32)} height={scale(32)} />
              {getUnreadNotificationCount() > 0 && (
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  style={styles.notificationBadge}
                />
              )}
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
            testID="personal_info_name_input"
            accessibilityLabel="personal_info_name_input"
            variant="clicked"
            label="Ad Soyad*"
            value={name}
            onChangeText={(t) => handleChange("name", t)}
            style={styles.inputSpacing}
            editable={!loading}
          />

          <CustomInput
            testID="personal_info_email_input"
            accessibilityLabel="personal_info_email_input"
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

          <CustomInput
            testID="personal_info_phone_input"
            accessibilityLabel="personal_info_phone_input"
            variant="clicked"
            label="Telefon Numarası"
            placeholder="+90"
            value={phone}
            onChangeText={(t) => handleChange("phone", t)}
            keyboardType="phone-pad"
            editable={!loading}
            style={styles.inputSpacing}
          />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            testID="personal_info_save_button"
            accessibilityLabel="personal_info_save_button"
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
                testID="personal_info_cancel_button"
                accessibilityLabel="personal_info_cancel_button"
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
  formContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    marginTop: VerticalSpacing["4xl"],
  },
  inputSpacing: {
    marginBottom: VerticalSpacing.md,
  },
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
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
