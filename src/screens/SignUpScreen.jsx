import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomCheckbox from "../components/CustomCheckbox";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const SignUpScreen = () => {
  const navigation = useNavigation();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [number, setNumber] = useState("");

  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [userAgreement, setUserAgreement] = useState(false);
  const [privacyPolicy, setPrivacyPolicy] = useState(false);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: "", content: "" });

  const { width, height } = Dimensions.get("window");
  const openModal = (type) => {
    let title = "";
    let content = "";

    switch (type) {
      case "kvkk":
        title = "Kişisel Verileri Koruma Kanunu";
        content = ` Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum. Quisque sagittis urna interdum tincidunt hendrerit. Cras porta magna at augue tristique mollis. Maecenas fermentum nisi posuere mauris luctus cursus. Donec eu maximus orci, sit amet rutrum augue. Cras commodo nunc eu justo mattis, non pharetra enim iaculis. Donec viverra, ex ut sollicitudin accumsan, magna lectus eleifend ipsum, eget tempor turpis felis ut velit.

 Donec consequat vulputate porta. Donec et velit in dolor facilisis aliquet sit amet ut dolor. Donec et accumsan arcu. Morbi id hendrerit lorem, eu elementum mi. Mauris eu tellus ex. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin molestie interdum viverra. Sed in faucibus nunc. Quisque vel turpis suscipit massa fermentum congue vel nec velit. Nunc pretium lacinia dui, non finibus sapien.
Proin sagittis risus mauris, vitae rhoncus diam venenatis ac. Donec at pellentesque nunc. Integer vulputate convallis ligula, ac vehicula magna aliquet id. Mauris vitae risus tellus. Maecenas egestas elit id nibh condimentum, a fermentum ipsum pulvinar. Nullam non dapibus sapien, vitae consectetur dolor. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Morbi molestie euismod justo, at interdum urna. Cras non feugiat ipsum.`;

        break;
      case "userAgreement":
        title = "Kullanıcı Sözleşmesi";
        content = ` Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum. Quisque sagittis urna interdum tincidunt hendrerit. Cras porta magna at augue tristique mollis. Maecenas fermentum nisi posuere mauris luctus cursus. Donec eu maximus orci, sit amet rutrum augue. Cras commodo nunc eu justo mattis, non pharetra enim iaculis. Donec viverra, ex ut sollicitudin accumsan, magna lectus eleifend ipsum, eget tempor turpis felis ut velit.

 Donec consequat vulputate porta. Donec et velit in dolor facilisis aliquet sit amet ut dolor. Donec et accumsan arcu. Morbi id hendrerit lorem, eu elementum mi. Mauris eu tellus ex. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin molestie interdum viverra. Sed in faucibus nunc. Quisque vel turpis suscipit massa fermentum congue vel nec velit. Nunc pretium lacinia dui, non finibus sapien.
Proin sagittis risus mauris, vitae rhoncus diam venenatis ac. Donec at pellentesque nunc. Integer vulputate convallis ligula, ac vehicula magna aliquet id. Mauris vitae risus tellus. Maecenas egestas elit id nibh condimentum, a fermentum ipsum pulvinar. Nullam non dapibus sapien, vitae consectetur dolor. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Morbi molestie euismod justo, at interdum urna. Cras non feugiat ipsum.`;

        break;
      case "privacyPolicy":
        title = "Gizlilik Sözleşmesi";
        content = ` Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum. Quisque sagittis urna interdum tincidunt hendrerit. Cras porta magna at augue tristique mollis. Maecenas fermentum nisi posuere mauris luctus cursus. Donec eu maximus orci, sit amet rutrum augue. Cras commodo nunc eu justo mattis, non pharetra enim iaculis. Donec viverra, ex ut sollicitudin accumsan, magna lectus eleifend ipsum, eget tempor turpis felis ut velit.

 Donec consequat vulputate porta. Donec et velit in dolor facilisis aliquet sit amet ut dolor. Donec et accumsan arcu. Morbi id hendrerit lorem, eu elementum mi. Mauris eu tellus ex. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin molestie interdum viverra. Sed in faucibus nunc. Quisque vel turpis suscipit massa fermentum congue vel nec velit. Nunc pretium lacinia dui, non finibus sapien.
Proin sagittis risus mauris, vitae rhoncus diam venenatis ac. Donec at pellentesque nunc. Integer vulputate convallis ligula, ac vehicula magna aliquet id. Mauris vitae risus tellus. Maecenas egestas elit id nibh condimentum, a fermentum ipsum pulvinar. Nullam non dapibus sapien, vitae consectetur dolor. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Morbi molestie euismod justo, at interdum urna. Cras non feugiat ipsum.`;

        break;
    }

    setModalContent({ title, content });
    setModalVisible(true);
  };

  // Katı email validation - domain extension en az 2 karakter
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;

  const formatPhoneNumber = (value) => {
    // Sadece rakamları al
    const numbers = value.replace(/\D/g, "");

    // 90 ile başlıyorsa onu kaldır
    const cleanNumbers = numbers.startsWith("90") ? numbers.slice(2) : numbers;

    // Formatla: +90 (5XX) XXX XX XX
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
        if (!value.trim()) return "Şifre boş bırakılamaz."; // Sadece boş kontrolü
        return undefined;
      default:
        return undefined;
    }
  };

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (field === "number") setNumber(value);

    // Gerçek zamanlı email validasyonu için
    if (field === "email" && touched.email) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    } else if (touched[field]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handlePhoneChange = (value) => {
    const formatted = formatPhoneNumber(value);
    handleChange("number", formatted);
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    let value = "";
    switch (field) {
      case "name":
        value = name;
        break;
      case "email":
        value = email;
        break;
      case "password":
        value = password;
        break;
      case "number":
        value = number;
        break;
      default:
        value = "";
    }

    const error = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isFormValid = () => {
    const nameError = validateField("name", name);
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    const numberError = validateField("number", number);
    const termsAccepted = kvkkAccepted && userAgreement && privacyPolicy;

    return (
      !nameError &&
      !emailError &&
      !passwordError &&
      !numberError &&
      termsAccepted
    );
  };
  const handleSubmit = async () => {
    // Tüm alanları touched olarak işaretle
    setTouched({
      name: true,
      email: true,
      password: true,
      number: true,
    });

    // Tüm hataları kontrol et - ÖNCE validation
    const nameError = validateField("name", name);
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    // Telefon opsiyonel olduğu için number validation yok

    setErrors({
      name: nameError,
      email: emailError,
      password: passwordError,
      number: undefined, // Telefon opsiyonel
    });

    // Form validation - ÖNCE kontrol et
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

    // Validation başarılıysa register çağır
    const result = await register({
      name,
      email,
      password,
      phone: number || "", // Boşsa boş string gönder
    });

    if (result.success) {
      console.log("Kayıt başarılı:", result.user);
      navigation.navigate("SignIn");
    } else {
      alert(result.error || "Kayıt sırasında bir hata oluştu.");
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FFFFFF" : "transparent"}
        barStyle="dark-content"
      />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Logo
              width={moderateScale(width < 360 ? 40 : 60)}
              height={moderateScale(width < 360 ? 70 : 90)}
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
              <Text
                style={[
                  Typography.styles.h4Semibold,
                  {
                    textAlign: "center",
                    marginBottom: verticalScale(8),
                    color: Colors.neutral?.[900] || "#1C1C1C",
                  },
                ]}
              >
                Kayıt Ol
              </Text>
              <Text
                style={[
                  Typography.styles.body1,
                  {
                    textAlign: "center",
                    color: Colors.neutral?.[400] || "#5E656D",
                    lineHeight: moderateScale(22),
                    paddingHorizontal: moderateScale(20),
                  },
                ]}
              >
                Hesabınızı oluşturun ve hemen başlayın!
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="Ad Soyad"
                placeholder="Ad ve Soyadınızı Girin"
                placeholderTextColor={Colors.neutral?.[300] || "#868C91"}
                value={name}
                onChangeText={(t) => handleChange("name", t)}
                onBlur={() => handleBlur("name")}
                errorMessage={" "}
                errorTextStyle={[
                  Typography.styles.labelSmallRegular,
                  { marginTop: verticalScale(4) },
                ]}
                required
                labelStyle={[Typography.styles.labelMedium]}
                inputContainerStyle={styles.defaultInputBorder}
                style={styles.inputSpacing}
              />

              <CustomInput
                label="E-Mail"
                placeholder="E-Mail Adresinizi Girin"
                placeholderTextColor={Colors.neutral?.[300] || "#868C91"}
                value={email}
                onChangeText={(t) => handleChange("email", t)}
                onBlur={() => handleBlur("email")}
                keyboardType="email-address"
                errorMessage={
                  touched.email && errors.email ? errors.email : " "
                }
                errorTextStyle={[
                  Typography.styles.labelSmallRegular,
                  { marginTop: verticalScale(4) },
                ]}
                required
                labelStyle={[Typography.styles.labelMedium]}
                inputContainerStyle={{
                  borderColor:
                    touched.email && errors.email
                      ? "#D03E3E"
                      : Colors.neutral?.[200] || "#CCCCCC",
                }}
                style={styles.inputSpacing}
              />
              <CustomInput
                label="Telefon Numarası"
                placeholder="+90 (5__) ___ __ __"
                placeholderTextColor={Colors.neutral?.[300] || "#868C91"}
                value={number}
                onChangeText={handlePhoneChange}
                keyboardType="numeric"
                labelStyle={[Typography.styles.labelMedium]}
                inputContainerStyle={styles.defaultInputBorder}
                errorMessage={" "}
                style={styles.inputSpacing}
              />

              <CustomInput
                label="Şifre"
                placeholder="Şifrenizi Belirleyin"
                value={password}
                onChangeText={(t) => handleChange("password", t)}
                onBlur={() => handleBlur("password")}
                secureTextEntry
                showPasswordToggle
                errorMessage={" "}
                errorTextStyle={[
                  Typography.styles.labelSmallRegular,
                  { marginTop: verticalScale(4) },
                ]}
                required
                labelStyle={[Typography.styles.labelMedium]}
                placeholderTextColor={Colors.neutral?.[300] || "#868C91"}
                inputContainerStyle={styles.defaultInputBorder}
                style={styles.inputSpacing}
              />

              {/* Checkboxlar */}
              <View
                style={[
                  styles.checkboxContainer,
                  { marginTop: verticalScale(30) },
                ]}
              >
                <CustomCheckbox
                  checked={kvkkAccepted}
                  onPress={() => setKvkkAccepted(!kvkkAccepted)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <TouchableOpacity onPress={() => openModal("kvkk")}>
                        <Text
                          style={[
                            Typography.styles.bodyMedium,
                            styles.kvkkUnderlined,
                          ]}
                        >
                          KVKK
                        </Text>
                      </TouchableOpacity>
                      <Text style={Typography.styles.bodyMediumRegular}>
                        {" "}
                        metnini okudum, onaylıyorum.*
                      </Text>
                    </Text>
                  }
                  useGradient
                />

                <CustomCheckbox
                  checked={userAgreement}
                  onPress={() => setUserAgreement(!userAgreement)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <TouchableOpacity
                        onPress={() => openModal("userAgreement")}
                      >
                        <Text
                          style={[
                            Typography.styles.bodyMedium,
                            styles.kvkkUnderlined,
                          ]}
                        >
                          Kullanıcı Sözleşmesi
                        </Text>
                      </TouchableOpacity>
                      <Text style={Typography.styles.bodyMediumRegular}>
                        {" "}
                        'ni okudum, onaylıyorum.*
                      </Text>
                    </Text>
                  }
                  useGradient
                />

                <CustomCheckbox
                  checked={privacyPolicy}
                  onPress={() => setPrivacyPolicy(!privacyPolicy)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <TouchableOpacity
                        onPress={() => openModal("privacyPolicy")}
                      >
                        <Text
                          style={[
                            Typography.styles.bodyMedium,
                            styles.kvkkUnderlined,
                          ]}
                        >
                          Gizlilik Sözleşmesi
                        </Text>
                      </TouchableOpacity>
                      <Text style={Typography.styles.bodyMediumRegular}>
                        {" "}
                        'ni okudum, onaylıyorum.*
                      </Text>
                    </Text>
                  }
                  useGradient
                />
              </View>
            </View>

            {/* Button & footer */}
            <View style={styles.bottomButtonContainer}>
              <CustomButton
                title="Devam Et"
                variant={isFormValid() ? "active" : "desible"}
                onPress={handleSubmit}
                disabled={!isFormValid()}
                style={styles.submitButton}
                textStyle={[
                  Typography.styles.h5Medium,
                  {
                    color: "white",
                    textAlign: "center",
                  },
                ]}
              />
              <View style={styles.subContent}>
                <Text
                  style={[
                    Typography.styles.bodyMediumRegular,
                    {
                      color: "#4A4849",
                      fontSize: moderateScale(14),
                    },
                  ]}
                >
                  Zaten Hesabın Var Mı?
                </Text>

                <TouchableOpacity onPress={() => navigation.navigate("SignIn")}>
                  <MaskedView
                    maskElement={
                      <Text
                        style={[
                          Typography.styles.bodyLargeSemibold,
                          {
                            fontSize: moderateScale(14),
                            textDecorationLine: "underline",
                            marginLeft: moderateScale(6),
                          },
                        ]}
                      >
                        Giriş Yap
                      </Text>
                    }
                  >
                    <LinearGradient
                      colors={["#6781F5", "#54A2FE"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Text
                        style={[
                          Typography.styles.bodyLargeSemibold,
                          {
                            fontSize: moderateScale(14),
                            opacity: 0, // Text görünmez, sadece mask için
                            textDecorationLine: "underline",
                            marginLeft: moderateScale(6),
                          },
                        ]}
                      >
                        Giriş Yap
                      </Text>
                    </LinearGradient>
                  </MaskedView>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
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
          {/* Dış alana basınca modal kapanır */}
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>

          {/* Modal kutusu */}
          <View style={styles.modalContainer}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalContent.title}</Text>
            </View>

            {/* Scrollable içerik */}
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalContentContainer}
              showsVerticalScrollIndicator={true}
              bounces={true}
              scrollEventThrottle={16}
            >
              <Text style={styles.modalText}>{modalContent.content}</Text>
            </ScrollView>

            {/* Footer */}
            <View style={styles.modalFooter}>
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
export default SignUpScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topSafeArea: {
    flex: 0,
    backgroundColor: "#FFFFFF",
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "transparent",
  },
  gradientContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(0),
  },

  header: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(4),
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
    left: moderateScale(16),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-30),
  },

  content: {
    paddingHorizontal: moderateScale(16),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
    marginTop: verticalScale(12),
  },
  inputSpacing: {
    marginBottom: verticalScale(0),
  },
  defaultInputBorder: {
    borderColor: Colors.neutral?.[200] || "#CCCCCC",
  },

  checkboxContainer: {
    gap: verticalScale(2),
    marginTop: verticalScale(16),
  },
  agreementText: {
    flex: 1,
    fontSize: moderateScale(14),
    color: "#868C91",
    lineHeight: moderateScale(20),
    fontFamily: "Montserrat-Regular",
    fontWeight: "400",
  },
  kvkkUnderlined: {
    textDecorationLine: "underline",
    textDecorationColor: "#5E656D",
    fontWeight: "400",
    color: "#5E656D",
  },

  bottomButtonContainer: {
    marginTop: verticalScale(24),
  },
  submitButton: {
    width: "100%",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(16),
    marginBottom: 40,
  },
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
    backgroundColor: "white",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: height * 0.95, // max-height kullan, flex yerine
    minHeight: height * 0.87, // minimum yükseklik
    flexDirection: "column",
  },

  modalHeader: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    paddingTop: 50, // biraz azalttım
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  modalTitle: {
    ...Typography.styles.h5Semibold,
    textAlign: "center",
    color: "#363F48",
    flex: 1,
  },

  modalScroll: {
    flex: 1,
    paddingHorizontal: 24,
  },

  modalContentContainer: {
    paddingTop: 20,
    paddingBottom: 20,
    minHeight: 400, // minimum içerik yüksekliği ekle
  },

  modalText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#363F48",
    textAlign: "justify",
    // Typography'den gelen potansiyel sorunlu stilleri override et
    flex: undefined,
    height: undefined,
    maxHeight: undefined,
    minHeight: undefined,
    position: undefined,
  },

  modalFooter: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
    backgroundColor: "white",
  },

  modalButton: {
    width: "100%",
    borderRadius: 24,
  },

  modalButtonText: {
    ...Typography.styles.h6Medium,
    color: "white",
    textAlign: "center",
  },
});
