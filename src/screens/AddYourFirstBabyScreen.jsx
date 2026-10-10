// screens/AddYourFirstBabyScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  ActionSheetIOS,
  useWindowDimensions,
  Dimensions,
  Image,
  Keyboard,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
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
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  isTablet,
} from "../utils/responsive";
import {
  checkAndRequestCameraPermission,
  checkAndRequestMediaPermission,
  takePhotoDirect,
  pickImageDirect,
} from "../utils/imagePickerHelper";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import CustomDropdown from "../components/CustomDropdown";
import CustomRadioButton from "../components/CustomRadioButton";
import PermissionModal from "../components/PermissionModal";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";

// Tam ekran yüksekliği
const { height: SCREEN_HEIGHT } = Dimensions.get("screen");

const AddYourFirstBabyScreen = () => {
  const navigation = useNavigation();
  const { addBaby, logout, babies } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [relationship, setRelationship] = useState("");
  const [photo, setPhoto] = useState(null);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionModalType, setPermissionModalType] = useState("gallery");

  // Bottom padding
  const bottomPadding =
    Platform.OS === "android" ? VerticalSpacing.xl : VerticalSpacing.md;

  // Dropdown options
  const relationshipOptions = [
    { label: "Anne", value: "mother" },
    { label: "Baba", value: "father" },
    { label: "Bakıcı", value: "caregiver" },
    { label: "Diğer", value: "other" },
  ];

  // Photo handlers - GÜNCELLEME
  const handlePhotoSelect = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ["İptal", "Fotoğraf Çek", "Kütüphaneden Seç"],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) handleCameraSelect();
          else if (buttonIndex === 2) handleGallerySelect();
        },
      );
    } else {
      setShowPhotoOptions(true);
    }
  };

  const handleCameraSelect = async () => {
    console.log("📷 Kamera açılıyor...");
    setShowPhotoOptions(false);

    const hasPermission = await checkAndRequestCameraPermission();
    if (!hasPermission) {
      setPermissionModalType("camera");
      setPermissionModalVisible(true);
      return;
    }

    const photoUri = await takePhotoDirect();
    if (photoUri) {
      setPhoto(photoUri);
      console.log("✅ Fotoğraf kaydedildi:", photoUri);
    }
  };

  const handleGallerySelect = async () => {
    console.log("🖼️ Galeri açılıyor...");
    setShowPhotoOptions(false);

    const hasPermission = await checkAndRequestMediaPermission();
    if (!hasPermission) {
      setPermissionModalType("gallery");
      setPermissionModalVisible(true);
      return;
    }

    const photoUri = await pickImageDirect();
    if (photoUri) {
      setPhoto(photoUri);
      console.log("✅ Fotoğraf kaydedildi:", photoUri);
    }
  };

  // Form handlers
  const handleChange = (field, value) => {
    if (field === "name") {
      const filteredValue = value.replace(/[^a-zA-ZçÇğĞıİöÖşŞüÜ\s]/g, "");
      setName(filteredValue);
      const error = validateName(filteredValue);
      setErrors((prev) => ({ ...prev, name: error }));
    }

    if (field === "birthDate") {
      const numericValue = value.replace(/[^0-9]/g, "");
      let formattedValue = numericValue;

      if (numericValue.length >= 3) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(2)}`;
      }
      if (numericValue.length >= 5) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(
          2,
          4,
        )}/${numericValue.slice(4, 8)}`;
      }
      setBirthDate(formattedValue);
      const error = validateBirthDate(formattedValue);
      setErrors((prev) => ({ ...prev, birthDate: error }));
    }

    if (field === "relationship") {
      setRelationship(value);
      if (errors.relationship) {
        setErrors((prev) => ({ ...prev, relationship: null }));
      }
    }
  };

  const validateName = (nameString) => {
    if (!nameString || nameString.trim() === "") {
      return "Lütfen bu alanı doldurun.";
    }
    const trimmed = nameString.trim();
    if (trimmed.length < 2) {
      return "Bebeğinizin adı en az 2 karakter olmalıdır.";
    }
    const nameRegex = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s]+$/;
    if (!nameRegex.test(trimmed)) {
      return "Bebeğinizin adı yalnızca harflerden oluşmalıdır.";
    }
    return null;
  };

  const parseBirthDate = (dateString) => {
    const parts = dateString.split("/");
    if (parts.length !== 3) return null;
    const [day, month, year] = parts;
    if (!day || !month || !year || year.length !== 4) return null;
    const date = new Date(
      parseInt(year, 10),
      parseInt(month, 10) - 1,
      parseInt(day, 10),
    );
    if (
      date.getFullYear() !== parseInt(year, 10) ||
      date.getMonth() !== parseInt(month, 10) - 1 ||
      date.getDate() !== parseInt(day, 10)
    ) {
      return null;
    }
    return date;
  };

  const validateBirthDate = (dateString) => {
    if (!dateString || dateString.trim() === "") {
      return "Lütfen bu alanı doldurun.";
    }
    const numericOnly = dateString.replace(/\//g, "");
    if (numericOnly.length < 8) {
      return "Lütfen geçerli bir tarih girin (GG/AA/YYYY).";
    }
    const parsed = parseBirthDate(dateString);
    if (!parsed) {
      return "Geçersiz tarih. Lütfen GG/AA/YYYY formatında girin.";
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsed > today) {
      return "Doğum tarihi bugünden ileri bir tarih olamaz.";
    }
    return null;
  };

  const handleGenderSelect = (selectedGender) => {
    setGender(selectedGender);
    if (errors.gender) {
      setErrors((prev) => ({ ...prev, gender: null }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "name") {
      const error = validateName(name);
      if (error) {
        setErrors((prev) => ({
          ...prev,
          name: error,
        }));
      }
    }
    if (field === "birthDate") {
      const error = validateBirthDate(birthDate);
      if (error) {
        setErrors((prev) => ({
          ...prev,
          birthDate: error,
        }));
      }
    }
  };

  const convertBirthDate = (dateString) => {
    const [day, month, year] = dateString.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  const validateForm = () => {
    const newErrors = {};
    const newTouched = {
      name: true,
      birthDate: true,
      gender: true,
      relationship: true,
    };

    const nameError = validateName(name);
    if (nameError) {
      newErrors.name = nameError;
    }

    if (!birthDate.trim()) {
      newErrors.birthDate = "Lütfen bu alanı doldurun.";
    } else {
      const birthDateError = validateBirthDate(birthDate);
      if (birthDateError) {
        newErrors.birthDate = birthDateError;
      }
    }

    if (!gender) {
      newErrors.gender = "Lütfen cinsiyet seçimi yapınız.";
    }

    if (!relationship) {
      newErrors.relationship = "Lütfen bu alanı doldurun.";
    }

    setErrors(newErrors);
    setTouched((prev) => ({ ...prev, ...newTouched }));

    return Object.keys(newErrors).length === 0;
  };

  const isFormValid = () =>
    name.trim() !== "" &&
    birthDate.trim() !== "" &&
    gender !== null &&
    relationship !== "" &&
    validateName(name) === null &&
    validateBirthDate(birthDate) === null;

  const handleSubmit = async () => {
    Keyboard.dismiss();

    const isValid = validateForm();
    if (!isValid) {
      return;
    }

    setLoading(true);
    try {
      const babyData = {
        name: name.trim(),
        birthDate: convertBirthDate(birthDate),
        gender: gender,
        relationship: relationship,
        photo: photo,
      };

      const result = await addBaby(babyData);

      if (result && result.success) {
        console.log("✅ Bebek başarıyla eklendi:", result.baby);
        // ✅ Main ekranına yönlendir, Home tab'ını aç
        navigation.reset({
          index: 0,
          routes: [{ name: "Main", params: { screen: "Home" } }],
        });
      } else {
        console.error("❌ Bebek ekleme hatası:", result?.error);
        Alert.alert(
          "Hata",
          result?.error || "Bebek eklenirken bir hata oluştu.",
        );
      }
    } catch (error) {
      console.error("❌ Bebek ekleme hatası:", error);
      Alert.alert(
        "Hata",
        error.message || "Bebek eklenirken beklenmedik bir hata oluştu.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExit = () => {
    // Eğer kullanıcının zaten kayıtlı bebeği varsa veya modal olarak açılmışsa geri dönebilir
    if (navigation.canGoBack() && babies && babies.length > 0) {
      navigation.goBack();
      return;
    }

    // İlk kez kayıt olmuş ve henüz bebek eklememiş kullanıcı için güvenli çıkış
    Alert.alert(
      "Çıkış Yapmak İstiyor musunuz?",
      "Bebek bilgisi ekleme adımını tamamlamadan çıkış yaparsanız oturumunuz kapatılacaktır.",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Çıkış Yap",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
            } catch (e) {
              console.log("Logout error:", e);
            }
            navigation.reset({
              index: 0,
              routes: [{ name: "SignUpSignIn" }],
            });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* StatusBar */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={true}
      />

      <LinearGradient
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          {/* Header Bar */}
          <View style={styles.topHeader}>
            <TouchableOpacity
              testID="add_baby_back_button"
              accessibilityLabel="add_baby_back_button"
              onPress={handleExit}
              style={styles.backButton}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
          </View>

          {/* Content - ScrollView içinde her şey */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: bottomPadding },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Title */}
              <Text
                testID="add_baby_title"
                accessibilityLabel="add_baby_title"
                style={styles.pageTitle}
              >
                Bebek Bilgileri
              </Text>

              {/* Avatar - GÜNCELLEME: Fotoğraf gösterimi */}
              <View style={styles.avatarContainer}>
                <TouchableOpacity
                  testID="add_baby_photo"
                  accessibilityLabel="add_baby_photo"
                  onPress={handlePhotoSelect}
                  activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
                >
                  {photo ? (
                    <Image source={{ uri: photo }} style={styles.avatarImage} />
                  ) : (
                    <LinearGradient
                      colors={["#E8F4FD", "#F0E8FD", "#FDE8F4"]}
                      style={styles.avatarCircle}
                    >
                      <AddBaby
                        testID="add_baby_photo_add_icon"
                        accessibilityLabel="add_baby_photo_add_icon"
                        style={styles.babyImage}
                      />
                    </LinearGradient>
                  )}
                </TouchableOpacity>
              </View>

              {/* Form */}
              <View style={styles.form}>
                {/* Baby Name Input */}
                <CustomInput
                  testID="add_baby_name_input"
                  accessibilityLabel="add_baby_name_input"
                  variant="filled"
                  label="Bebeğinizin Adı*"
                  placeholder="Bebeğinizin İsmini Yazın"
                  value={name}
                  onChangeText={(text) => handleChange("name", text)}
                  onBlur={() => handleBlur("name")}
                  helperText={errors.name || ""}
                />

                {/* Birth Date Input */}
                <CustomInput
                  testID="add_baby_birthdate_input"
                  accessibilityLabel="add_baby_birthdate_input"
                  variant="filled"
                  label="Bebeğinizin Doğum Tarihi*"
                  placeholder="GG/AA/YYYY"
                  value={birthDate}
                  onChangeText={(text) => handleChange("birthDate", text)}
                  onBlur={() => handleBlur("birthDate")}
                  keyboardType="numeric"
                  maxLength={10}
                  helperText={errors.birthDate || ""}
                />

                {/* Gender Selection */}
                <View style={styles.genderSection}>
                  <Text style={styles.labelStyle}>Bebeğinizin Cinsiyeti*</Text>
                  <View style={styles.genderButtonsRow}>
                    <CustomRadioButton
                      testID="add_baby_gender_girl"
                      accessibilityLabel="add_baby_gender_girl"
                      label="Kız"
                      value="female"
                      isSelected={gender === "female"}
                      onPress={() => handleGenderSelect("female")}
                      variant="female"
                      icon={<Women width={scale(20)} height={scale(20)} />}
                    />

                    <CustomRadioButton
                      testID="add_baby_gender_boy"
                      accessibilityLabel="add_baby_gender_boy"
                      label="Erkek"
                      value="male"
                      isSelected={gender === "male"}
                      onPress={() => handleGenderSelect("male")}
                      variant="male"
                      icon={<Man width={scale(20)} height={scale(20)} />}
                    />
                  </View>
                  {errors.gender && (
                    <Text
                      testID="add_baby_gender_error"
                      accessibilityLabel="add_baby_gender_error"
                      style={styles.fieldErrorText}
                    >
                      {errors.gender}
                    </Text>
                  )}
                </View>

                {/* Relationship Dropdown */}
                <CustomDropdown
                  testID="add_baby_relationship_dropdown"
                  accessibilityLabel="add_baby_relationship_dropdown"
                  label="Bebekle İlişki Durumunuz*"
                  required={false}
                  placeholder="Seçiniz"
                  value={relationship}
                  onValueChange={(value) => handleChange("relationship", value)}
                  options={relationshipOptions}
                  helperText={errors.relationship || ""}
                />
              </View>

              {/* Button - ScrollView içinde, en altta */}
              <View style={styles.buttonContainer}>
                <CustomButton
                  testID="add_baby_submit_button"
                  accessibilityLabel="add_baby_submit_button"
                  title={loading ? "Ekleniyor..." : "Bebeğimi Ekle"}
                  variant="active"
                  onPress={handleSubmit}
                  disabled={loading}
                  fullWidth
                />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      {/* Photo Options Overlay (Android) */}
      {showPhotoOptions && (
        <View style={StyleSheet.absoluteFill}>
          <TouchableOpacity
            style={styles.darkOverlay}
            activeOpacity={1}
            onPress={() => setShowPhotoOptions(false)}
          />
          <View style={[styles.photoOptionsContainer, { top: height / 3.6 }]}>
            <TouchableOpacity
              style={styles.photoOption}
              onPress={handleCameraSelect}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <Text
                testID="add_baby_photo_take_photo_text"
                accessibilityLabel="add_baby_photo_take_photo_text"
                style={styles.photoOptionText}
              >
                Fotoğraf Çek
              </Text>
              <PhotoCamera
                width={scale(22)}
                height={scale(22)}
                style={styles.photoOptionIcon}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.photoOption, styles.lastPhotoOption]}
              onPress={handleGallerySelect}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <Text
                testID="add_baby_photo_choose_gallery_text"
                accessibilityLabel="add_baby_photo_choose_gallery_text"
                style={styles.photoOptionText}
              >
                Kütüphaneden Seç
              </Text>
              <Media
                width={scale(22)}
                height={scale(22)}
                style={styles.photoOptionIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}
      {/* İzin Bilgilendirme Modalı */}
      <PermissionModal
        visible={permissionModalVisible}
        onClose={() => setPermissionModalVisible(false)}
        type={permissionModalType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  container: {
    flex: 1,
  },
  gradientContainer: {
    flex: 1,
    minHeight: SCREEN_HEIGHT,
  },
  safeArea: {
    flex: 1,
  },
  topHeader: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing.xs,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    flex: 1,
  },

  // ==================== Title ====================
  pageTitle: {
    ...TextStyles.h6SemiBold,
    textAlign: "center",
    marginTop: VerticalSpacing.xs,
    marginBottom: VerticalSpacing.xl,
    color: palette.gray500,
  },

  // ==================== Avatar - GÜNCELLEME ====================
  avatarContainer: {
    alignItems: "center",
    marginBottom: VerticalSpacing.lg,
  },
  avatarCircle: {
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(55),
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(55),
    backgroundColor: palette.gray100,
  },
  babyImage: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
  },

  // ==================== Form ====================
  form: {
    gap: VerticalGap["2xs"],
  },
  labelStyle: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: VerticalSpacing["2xs"],
  },

  // ==================== Gender Selection ====================
  genderSection: {
    marginBottom: VerticalSpacing.xs,
  },
  genderButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Gap.md,
    marginTop: VerticalSpacing["2xs"],
  },
  fieldErrorText: {
    ...TextStyles.labelSmallRegular,
    color: "#D03E3E",
    marginTop: verticalScale(6),
  },

  // ==================== Button ====================
  buttonContainer: {
    marginTop: "auto",
    marginBottom: VerticalSpacing.md,
    paddingTop: VerticalSpacing.xl,
  },

  // ==================== Photo Options Overlay ====================
  darkOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
  },
  photoOptionsContainer: {
    position: "absolute",
    right: HorizontalSpacing["2xl"],
    backgroundColor: palette.white,
    borderWidth: 0.5,
    borderColor: palette.gray100,
    borderRadius: ComponentSpacing.card.borderRadius,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    minWidth: scale(225),
    overflow: "hidden",
    zIndex: 30,
  },
  photoOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.lg,
    borderBottomWidth: 0.5,
    borderBottomColor: palette.gray100,
  },
  lastPhotoOption: {
    borderBottomWidth: 0,
  },
  photoOptionText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
    textDecorationLine: "none",
  },
  photoOptionIcon: {
    tintColor: palette.gray400,
  },
});

export default AddYourFirstBabyScreen;
