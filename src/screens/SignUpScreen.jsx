// screens/SignUpScreen.js
import React, { useReducer, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { InputVariants } from "../constants/CustomInputStyles";

// Utils
import {
  deviceSize,
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomCheckbox from "../components/CustomCheckbox";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const SignUpScreen = () => {
  const navigation = useNavigation();
  // Debug için ekle
  console.log("deviceSize:", deviceSize);
  console.log("Screen width:", width);
  const { register } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [number, setNumber] = useState("");

  // Checkbox states
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [userAgreement, setUserAgreement] = useState(false);
  const [privacyPolicy, setPrivacyPolicy] = useState(false);

  // Validation states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: "", content: "" });

  // Dinamik text stilleri - cihaz boyutuna göre
  // Dinamik text stilleri - cihaz boyutuna göre
  const isCompactScreen =
    deviceSize === "small" || deviceSize === "xs" || deviceSize === "medium";

  const dynamicTextStyles = {
    subtitle: {
      ...(isCompactScreen
        ? TextStyles.bodyMediumRegular
        : TextStyles.bodyLargeRegular),
      textAlign: "center",
      color: palette.gray400,
    },
    checkboxLabel: {
      ...(isCompactScreen
        ? TextStyles.bodySmallRegular
        : TextStyles.bodyMediumRegular),
      color: palette.gray300,
    },
    link: {
      textDecorationLine: "underline",
      ...(isCompactScreen
        ? TextStyles.bodySmallMedium
        : TextStyles.bodyMediumMedium),
      color: palette.gray400,
    },
  };

  // Modal içerikleri
  const openModal = (type) => {
    const modalData = {
      kvkk: {
        title: "Kişisel Verileri Koruma Kanunu",
        content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum.`,
      },
      userAgreement: {
        title: "Kullanıcı Sözleşmesi",
        content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula.`,
      },
      privacyPolicy: {
        title: "Gizlilik Sözleşmesi",
        content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate.`,
      },
    };

    setModalContent(modalData[type] || { title: "", content: "" });
    setModalVisible(true);
  };

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;

  // Telefon numarası formatla
  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    const cleanNumbers = numbers.startsWith("90") ? numbers.slice(2) : numbers;

    if (cleanNumbers.length >= 10) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6
      )} ${cleanNumbers.slice(6, 8)} ${cleanNumbers.slice(8, 10)}`;
    } else if (cleanNumbers.length >= 6) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6
      )} ${cleanNumbers.slice(6)}`;
    } else if (cleanNumbers.length >= 3) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(3)}`;
    } else if (cleanNumbers.length > 0) {
      return `+90 (${cleanNumbers}`;
    }
    return "";
  };

  // Field validation
  const validateField = (field, value) => {
    switch (field) {
      case "email":
        if (!value.trim()) return "Lütfen geçerli bir email adresi girin.";
        if (!emailRegex.test(value))
          return "Lütfen geçerli bir email adresi girin.";
        return undefined;
      case "name":
        if (!value.trim()) return "Ad Soyad boş bırakılamaz.";
        return undefined;
      case "password":
        if (!value.trim()) return "Şifre boş bırakılamaz.";
        return undefined;
      default:
        return undefined;
    }
  };

  // Handle input change
  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (field === "number") setNumber(value);

    if (touched[field]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  // Handle phone change
  const handlePhoneChange = (value) => {
    const formatted = formatPhoneNumber(value);
    handleChange("number", formatted);
  };

  // Handle blur - CustomInput'un onBlur'u yok, bu yüzden kullanmıyoruz
  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const valueMap = { name, email, password, number };
    const error = validateField(field, valueMap[field] || "");
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // Form validation
  const isFormValid = () => {
    const nameError = validateField("name", name);
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    const termsAccepted = kvkkAccepted && userAgreement && privacyPolicy;

    return !nameError && !emailError && !passwordError && termsAccepted;
  };

  // Handle submit
  const handleSubmit = async () => {
    setTouched({ name: true, email: true, password: true, number: true });

    const nameError = validateField("name", name);
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);

    setErrors({
      name: nameError,
      email: emailError,
      password: passwordError,
      number: undefined,
    });

    if (
      nameError ||
      emailError ||
      passwordError ||
      !kvkkAccepted ||
      !userAgreement ||
      !privacyPolicy
    ) {
      alert("Lütfen formdaki hataları düzeltin.");
      return;
    }

    const result = await register({
      name,
      email,
      password,
      phone: number || "",
    });

    if (result.success) {
      console.log("Kayıt başarılı:", result.user);
      navigation.navigate("SignIn");
    } else {
      alert(result.error || "Kayıt sırasında bir hata oluştu.");
    }
  };

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(40) : moderateScale(60),
    logoHeight: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  // Variant belirleme fonksiyonu
  const getInputVariant = (field) => {
    if (touched[field] && errors[field]) return "error";
    const valueMap = { name, email, password, number };
    if (valueMap[field] && valueMap[field].length > 0) return "filled";
    return "empty";
  };

  return (
    <View style={styles.container}>
      {/* StatusBar */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === "android"}
      />

      <LinearGradient
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <View style={styles.logoContainer}>
              <Logo
                width={dynamicStyles.logoWidth}
                height={dynamicStyles.logoHeight}
              />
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
                <Text style={styles.title}>Kayıt Ol</Text>
                <Text style={dynamicTextStyles.subtitle}>
                  Hesabınızı oluşturun ve hemen başlayın!
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                {/* Ad Soyad */}
                <CustomInput
                  variant="filled"
                  label="Ad Soyad*"
                  placeholder="Ad ve Soyadınızı Girin"
                  value={name}
                  onChangeText={(t) => handleChange("name", t)}
                  helperText={touched.name && errors.name ? errors.name : ""}
                  style={styles.inputSpacing}
                />

                {/* E-Mail */}
                <CustomInput
                  variant="filled"
                  label="E-Mail*"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={(t) => handleChange("email", t)}
                  keyboardType="email-address"
                  helperText={touched.email && errors.email ? errors.email : ""}
                  style={styles.inputSpacing}
                />

                {/* Telefon Numarası */}
                <CustomInput
                  variant="filled"
                  label="Telefon Numarası"
                  placeholder="+90 (5__) ___ __ __"
                  value={number}
                  onChangeText={handlePhoneChange}
                  keyboardType="numeric"
                  style={styles.inputSpacing}
                />

                {/* Şifre */}
                <CustomInput
                  variant="filled"
                  label="Şifre*"
                  placeholder="Şifrenizi Belirleyin"
                  value={password}
                  onChangeText={(t) => handleChange("password", t)}
                  secureTextEntry={true}
                  helperText={
                    touched.password && errors.password ? errors.password : ""
                  }
                  style={styles.inputSpacing}
                />

                {/* Checkboxes */}
                <View style={styles.checkboxContainer}>
                  {/* KVKK */}
                  <CustomCheckbox
                    checked={kvkkAccepted}
                    onPress={() => setKvkkAccepted(!kvkkAccepted)}
                    labelComponent={
                      <Text style={dynamicTextStyles.checkboxLabel}>
                        <Text
                          style={dynamicTextStyles.link}
                          onPress={() => openModal("kvkk")}
                        >
                          KVKK
                        </Text>
                        {" metnini okudum, onaylıyorum.*"}
                      </Text>
                    }
                  />

                  {/* Kullanıcı Sözleşmesi */}
                  <CustomCheckbox
                    checked={userAgreement}
                    onPress={() => setUserAgreement(!userAgreement)}
                    labelComponent={
                      <Text style={dynamicTextStyles.checkboxLabel}>
                        <Text
                          style={dynamicTextStyles.link}
                          onPress={() => openModal("userAgreement")}
                        >
                          Kullanıcı Sözleşmesi
                        </Text>
                        {"'ni okudum, onaylıyorum.*"}
                      </Text>
                    }
                  />

                  {/* Gizlilik Sözleşmesi */}
                  <CustomCheckbox
                    checked={privacyPolicy}
                    onPress={() => setPrivacyPolicy(!privacyPolicy)}
                    labelComponent={
                      <Text style={dynamicTextStyles.checkboxLabel}>
                        <Text
                          style={dynamicTextStyles.link}
                          onPress={() => openModal("privacyPolicy")}
                        >
                          Gizlilik Sözleşmesi
                        </Text>
                        {"'ni okudum, onaylıyorum.*"}
                      </Text>
                    }
                  />
                </View>
              </View>

              {/* Button & Footer */}
              <View style={styles.bottomButtonContainer}>
                <CustomButton
                  title="Devam Et"
                  variant={isFormValid() ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid()}
                  style={styles.submitButton}
                  textStyle={styles.submitButtonText}
                />

                <View style={styles.subContent}>
                  <Text style={styles.subContentText}>
                    Zaten Hesabın Var Mı?
                  </Text>

                  <TouchableOpacity
                    onPress={() => navigation.navigate("SignIn")}
                  >
                    <MaskedView
                      maskElement={
                        <Text style={styles.signInLinkMask}>Giriş Yap</Text>
                      }
                    >
                      <LinearGradient
                        colors={palette.gradients.gradient1}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={[styles.signInLinkMask, { opacity: 0 }]}>
                          Giriş Yap
                        </Text>
                      </LinearGradient>
                    </MaskedView>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
        statusBarTranslucent={true}
      >
        <StatusBar
          backgroundColor="rgba(0, 0, 0, 0.5)"
          barStyle="light-content"
          translucent={true}
        />

        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>

          <View
            style={[
              styles.modalContainer,
              { maxHeight: height * 0.95, minHeight: height * 0.87 },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalContent.title}</Text>
            </View>

            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalContentContainer}
              showsVerticalScrollIndicator={true}
              bounces={true}
            >
              <Text style={styles.modalText}>{modalContent.content}</Text>
            </ScrollView>

            <View
              style={[
                styles.modalFooter,
                { paddingBottom: Math.max(verticalScale(20), insets.bottom) },
              ]}
            >
              <CustomButton
                title="Okudum, Onaylıyorum"
                variant="active"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
                textStyle={styles.modalButtonText}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(20),
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(32),
    paddingBottom: verticalScale(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: scale(16),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-10),
  },

  // ==================== Content Styles ====================
  content: {
    paddingHorizontal: scale(16),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  title: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    marginBottom: verticalScale(8),
    color: palette.gray900,
  },

  // ==================== Form Styles ====================

  inputSpacing: {
    marginBottom: verticalScale(12),
  },

  // ==================== Checkbox Styles ====================
  checkboxContainer: {
    marginTop: verticalScale(32),
  },

  // ==================== Button Styles ====================
  bottomButtonContainer: {
    marginTop: verticalScale(20),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(16),
    marginBottom: verticalScale(40),
  },
  subContentText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  signInLinkMask: {
    ...TextStyles.bodyLargeSemiBold,
    textDecorationLine: "underline",
    marginLeft: scale(6),
  },

  // ==================== Modal Styles ====================
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.56)",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(32),
    borderTopRightRadius: scale(32),
    flexDirection: "column",
  },
  modalHeader: {
    paddingHorizontal: scale(24),
    paddingBottom: verticalScale(8),
    paddingTop: verticalScale(50),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    ...TextStyles.h5SemiBold,
    textAlign: "center",
    color: palette.gray500,
    flex: 1,
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  modalContentContainer: {
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(20),
    minHeight: verticalScale(400),
  },
  modalText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    textAlign: "justify",
  },
  modalFooter: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
    backgroundColor: palette.white,
  },
  modalButton: {
    width: "100%",
    borderRadius: scale(24),
  },
  modalButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default SignUpScreen;
