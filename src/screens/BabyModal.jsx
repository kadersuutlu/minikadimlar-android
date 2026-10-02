// screens/BabyModal.js
// ✅ FIX 1: visible=false olunca photo sıfırlanır (eski fotoğraf kalmaz)
// ✅ FIX 2: relationship edit modda dolu gelir (toUpperCase/toLowerCase uyumu)
// ✅ FIX 3: onClose önce çağrılır, resetForm sonra — form karışmaz
// ✅ FIX 4: Future date validation korundu
// ✅ FIX 5: onSave hata dönerse notification gösterilmez, alert gösterilir

import React, { useState, useEffect } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActionSheetIOS,
  useWindowDimensions,
  Keyboard,
  KeyboardAvoidingView,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import {
  checkAndRequestCameraPermission,
  checkAndRequestMediaPermission,
  takePhotoDirect,
  pickImageDirect,
} from "../utils/imagePickerHelper";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { ButtonDimensions } from "../constants/CustomButtonStyles";
import CustomRadioButton from "../components/CustomRadioButton";
import CustomDropdown from "../components/CustomDropdown";
import SuccessNotification from "../components/SuccessNotification";
import PermissionModal from "../components/PermissionModal";
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";

// ✅ FIX 5: Fotoğrafın yeni seçilmiş local URI mi yoksa mevcut URL mi olduğunu kontrol et
const isLocalPhotoUri = (uri) => {
  if (!uri) return false;
  return uri.startsWith("file://") || uri.startsWith("content://");
};

const BabyModal = ({ visible, onClose, onSave, initialData }) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [relationship, setRelationship] = useState("");
  const [photo, setPhoto] = useState(null);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionModalType, setPermissionModalType] = useState("gallery");

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true),
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false),
    );
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useEffect(() => {
    // ✅ FIX 1: Modal kapanınca photo'yu sıfırla — eski fotoğraf kalmasın
    if (!visible) {
      setPhoto(null);
      return;
    }

    console.log("🔄 BabyModal useEffect tetiklendi");
    console.log("📦 initialData:", JSON.stringify(initialData, null, 2));

    if (initialData) {
      console.log("✏️ EDIT MODU: Form doluyor...");

      setName(initialData.name || "");

      if (initialData.birthDate) {
        const [year, month, day] = initialData.birthDate.split("-");
        setBirthDate(`${day}/${month}/${year}`);
      } else {
        setBirthDate("");
      }

      setGender(initialData.gender ? initialData.gender.toLowerCase() : null);

      // ✅ FIX 2: relationship her zaman lowercase — dropdown değerleriyle uyumlu
      const rel = initialData.relationship || "";
      setRelationship(rel.toLowerCase());

      setPhoto(initialData.photo || null);

      console.log("✅ Form dolduruldu, relationship:", rel.toLowerCase());
    } else {
      console.log("🆕 YENİ BEBEK MODU: Form temizleniyor...");
      resetForm();
    }
  }, [visible, initialData]);

  const resetForm = () => {
    setName("");
    setBirthDate("");
    setGender(null);
    setRelationship("");
    setPhoto(null);
    setTouched({});
    setErrors({});
    setShowNotification(false);
    setNotificationMessage("");
    console.log("🔄 Form sıfırlandı");
  };

  const relationshipOptions = [
    { label: "Anne", value: "mother" },
    { label: "Baba", value: "father" },
    { label: "Bakıcı", value: "caregiver" },
    { label: "Diğer", value: "other" },
  ];

  const handlePhotoSelect = () => {
    Keyboard.dismiss();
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

  const handleChange = (field, value) => {
    if (field === "name") {
      const filteredValue = value.replace(/[^a-zA-ZçÇğĞıİöÖşŞüÜ\s]/g, "");
      setName(filteredValue);
      if (errors.name) {
        setErrors((prev) => ({ ...prev, name: null }));
      }
    }

    if (field === "birthDate") {
      const numericValue = value.replace(/[^0-9]/g, "");
      let formattedValue = numericValue;
      if (numericValue.length >= 3) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(2)}`;
      }
      if (numericValue.length >= 5) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(2, 4)}/${numericValue.slice(4, 8)}`;
      }
      setBirthDate(formattedValue);
      if (errors.birthDate) {
        setErrors((prev) => ({ ...prev, birthDate: null }));
      }
    }

    if (field === "relationship") setRelationship(value);

    if (field !== "name" && field !== "birthDate" && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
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
        setErrors((prev) => ({ ...prev, name: error }));
      }
    }
    if (field === "birthDate") {
      const error = validateBirthDate(birthDate);
      if (error) {
        setErrors((prev) => ({ ...prev, birthDate: error }));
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

  const isFormValid = () => {
    return (
      name.trim() !== "" &&
      birthDate.trim() !== "" &&
      gender !== null &&
      relationship !== "" &&
      validateName(name) === null &&
      validateBirthDate(birthDate) === null
    );
  };

  const handleSave = async () => {
    Keyboard.dismiss();

    const isValid = validateForm();
    if (!isValid) {
      return;
    }

    setLoading(true);
    try {
      // ✅ FIX 5: Sadece yeni seçilen local URI'yi gönder
      // Edit modda mevcut http:// URL'si varsa photo göndermiyoruz — backend mevcut fotoğrafı korur
      const photoToSend = isLocalPhotoUri(photo) ? photo : null;

      const babyData = {
        id: initialData?.id,
        name: name.trim(),
        birthDate: convertBirthDate(birthDate),
        gender: gender.toUpperCase(),
        relationship: relationship.toUpperCase(),
        photo: photoToSend,
      };

      console.log("💾 Bebek kaydediliyor:", {
        ...babyData,
        photo: photoToSend ? "local URI" : null,
      });

      const result = await onSave(babyData);

      if (result && result.success) {
        setNotificationMessage(
          initialData
            ? "Bebek başarı ile güncellendi"
            : "Bebek başarı ile eklendi",
        );
        setShowNotification(true);

        setTimeout(() => {
          setShowNotification(false);
          setNotificationMessage("");
          onClose();
          setTimeout(() => resetForm(), 50);
        }, 2000);
      } else {
        alert(result?.error || "Kayıt sırasında bir hata oluştu.");
      }
    } catch (error) {
      console.error("❌ Bebek kaydetme hatası:", error);
      if (error.message && error.message.includes("Unauthorized")) {
      } else {
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Keyboard.dismiss();
    resetForm();
    onClose();
  };

  const hideNotification = () => {
    setShowNotification(false);
    setNotificationMessage("");
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleCancel}
      statusBarTranslucent={true}
    >
      {visible && <StatusBar style="light" />}

      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoidingView}
          keyboardVerticalOffset={0}
        >
          <View style={[styles.container, { height: "90%" }]}>
            <LinearGradient
              colors={
                palette.gradients.onboarding || [palette.white, "#FCEDF0"]
              }
              locations={[0.38, 0.89]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.gradientContainer}
            >
              <View style={styles.handleBarContainer}>
                <View style={styles.handleBar} />
              </View>

              <View style={styles.header}>
                <Text
                  testID="baby_modal_title"
                  accessibilityLabel="baby_modal_title"
                  style={styles.title}
                >
                  {initialData ? "Bebek Güncelle" : "Bebek Ekle"}
                </Text>
              </View>

              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                  styles.scrollContent,
                  keyboardVisible && { paddingBottom: 150 },
                ]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                nestedScrollEnabled={true}
                bounces={false}
              >
                <View style={styles.avatarContainer}>
                  <TouchableOpacity
                    testID="baby_modal_photo"
                    accessibilityLabel="baby_modal_photo"
                    onPress={handlePhotoSelect}
                  >
                    {photo ? (
                      <Image
                        source={{ uri: photo }}
                        style={styles.avatarImage}
                      />
                    ) : (
                      <AddBaby
                        testID="baby_modal_photo_add_icon"
                        accessibilityLabel="baby_modal_photo_add_icon"
                        width={moderateScale(110)}
                        height={moderateScale(110)}
                      />
                    )}
                  </TouchableOpacity>
                </View>

                <View style={styles.form}>
                  <CustomInput
                    testID="baby_modal_name_input"
                    accessibilityLabel="baby_modal_name_input"
                    variant="filled"
                    label="Bebeğinizin Adı*"
                    placeholder="Bebeğinizin İsmini Yazın"
                    value={name}
                    onChangeText={(text) => handleChange("name", text)}
                    onBlur={() => handleBlur("name")}
                    helperText={
                      touched.name && errors.name ? errors.name : ""
                    }
                  />

                  <CustomInput
                    testID="baby_modal_birthdate_input"
                    accessibilityLabel="baby_modal_birthdate_input"
                    variant="filled"
                    label="Bebeğinizin Doğum Tarihi*"
                    placeholder="GG/AA/YYYY"
                    value={birthDate}
                    onChangeText={(text) => handleChange("birthDate", text)}
                    onBlur={() => handleBlur("birthDate")}
                    keyboardType="numeric"
                    maxLength={10}
                    helperText={
                      touched.birthDate && errors.birthDate
                        ? errors.birthDate
                        : ""
                    }
                  />

                  <View style={styles.genderContainer}>
                    <Text style={styles.labelStyle}>
                      Bebeğinizin Cinsiyeti*
                    </Text>
                    <View style={styles.genderButtonsRow}>
                      <CustomRadioButton
                        testID="baby_modal_gender_girl"
                        accessibilityLabel="baby_modal_gender_girl"
                        label="Kız"
                        value="female"
                        isSelected={gender === "female"}
                        onPress={() => handleGenderSelect("female")}
                        variant="female"
                        icon={<Women width={scale(20)} height={scale(20)} />}
                      />
                      <CustomRadioButton
                        testID="baby_modal_gender_boy"
                        accessibilityLabel="baby_modal_gender_boy"
                        label="Erkek"
                        value="male"
                        isSelected={gender === "male"}
                        onPress={() => handleGenderSelect("male")}
                        variant="male"
                        icon={<Man width={scale(20)} height={scale(20)} />}
                      />
                    </View>
                    {touched.gender && errors.gender && (
                      <Text
                        testID="baby_modal_gender_error"
                        accessibilityLabel="baby_modal_gender_error"
                        style={styles.fieldErrorText}
                      >
                        {errors.gender}
                      </Text>
                    )}
                  </View>

                  <CustomDropdown
                    testID="baby_modal_relationship_dropdown"
                    accessibilityLabel="baby_modal_relationship_dropdown"
                    label="Bebekle İlişki Durumunuz*"
                    required={false}
                    placeholder="Seçiniz"
                    value={relationship}
                    onValueChange={(value) =>
                      handleChange("relationship", value)
                    }
                    options={relationshipOptions}
                    helperText={
                      touched.relationship && errors.relationship
                        ? errors.relationship
                        : ""
                    }
                  />
                </View>

                <View style={{ flex: 1, minHeight: VerticalSpacing.xl }} />
              </ScrollView>

              <View
                style={[
                  styles.buttonContainer,
                  {
                    paddingBottom: Math.max(
                      insets.bottom,
                      VerticalSpacing.lg,
                    ),
                  },
                ]}
              >
                <CustomButton
                  testID="baby_modal_save_button"
                  accessibilityLabel="baby_modal_save_button"
                  title={loading ? "Kaydediliyor..." : "Kaydet"}
                  variant="active"
                  onPress={() => {
                    if (!loading) {
                      handleSave();
                    }
                  }}
                  disabled={loading}
                  fullWidth
                />

                <View style={styles.gradientBorderContainer}>
                  <LinearGradient
                    colors={palette.gradients.gradient1}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientBorder}
                  >
                    <TouchableOpacity
                      testID="baby_modal_cancel_button"
                      accessibilityLabel="baby_modal_cancel_button"
                      style={styles.innerButton}
                      activeOpacity={0.8}
                      onPress={handleCancel}
                      disabled={loading}
                    >
                      <MaskedView
                        style={styles.maskedViewButton}
                        maskElement={
                          <View
                            style={{
                              flex: 1,
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text style={styles.maskedText}>Vazgeç</Text>
                          </View>
                        }
                      >
                        <LinearGradient
                          colors={palette.gradients.gradient1}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.maskedGradient}
                        />
                      </MaskedView>
                    </TouchableOpacity>
                  </LinearGradient>
                </View>
              </View>

              <SuccessNotification
                visible={showNotification}
                message={notificationMessage}
                onHide={hideNotification}
                duration={2000}
              />
            </LinearGradient>
          </View>
        </KeyboardAvoidingView>

        {showPhotoOptions && Platform.OS === "android" && (
          <View style={styles.photoPopupOverlay}>
            <TouchableOpacity
              style={styles.photoOverlayBackground}
              activeOpacity={1}
              onPress={() => setShowPhotoOptions(false)}
            />
            <View style={[styles.photoOptionsContainer, { top: height / 2.7 }]}>
              <TouchableOpacity
                testID="baby_modal_photo_take_button"
                accessibilityLabel="baby_modal_photo_take_button"
                style={styles.photoOption}
                onPress={handleCameraSelect}
                activeOpacity={0.7}
              >
                <Text
                  testID="baby_modal_photo_take_text"
                  accessibilityLabel="baby_modal_photo_take_text"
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
                testID="baby_modal_photo_gallery_button"
                accessibilityLabel="baby_modal_photo_gallery_button"
                style={[styles.photoOption, styles.lastPhotoOption]}
                onPress={handleGallerySelect}
                activeOpacity={0.7}
              >
                <Text
                  testID="baby_modal_photo_gallery_text"
                  accessibilityLabel="baby_modal_photo_gallery_text"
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
    </Modal>
  );
};

export default BabyModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  keyboardAvoidingView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: {
    borderTopLeftRadius: ComponentSpacing.modal.borderRadius,
    borderTopRightRadius: ComponentSpacing.modal.borderRadius,
    overflow: "hidden",
  },
  gradientContainer: {
    flex: 1,
    borderTopLeftRadius: ComponentSpacing.modal.borderRadius,
    borderTopRightRadius: ComponentSpacing.modal.borderRadius,
  },
  handleBarContainer: {
    alignItems: "center",
    paddingTop: VerticalSpacing.sm,
  },
  handleBar: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray300,
    borderRadius: scale(2),
  },
  header: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
  },
  title: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing.md,
    flexGrow: 1,
  },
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
  babyIcon: {
    width: moderateScale(70),
    height: moderateScale(70),
  },
  form: { gap: VerticalGap.md },
  genderContainer: { marginBottom: VerticalSpacing.xs },
  labelStyle: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: VerticalSpacing["2xs"],
  },
  genderButtonsRow: {
    flexDirection: "row",
    gap: Gap.md,
    marginTop: VerticalSpacing["2xs"],
  },
  fieldErrorText: {
    ...TextStyles.labelSmallRegular,
    color: "#D03E3E",
    marginTop: verticalScale(6),
  },
  buttonContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.md,
    gap: VerticalGap.sm,
    backgroundColor: "transparent",
  },
  gradientBorderContainer: { width: "100%" },
  gradientBorder: {
    borderRadius: ComponentSpacing.button.borderRadius,
    padding: 1.5,
    height: ButtonDimensions.height,
  },
  innerButton: {
    backgroundColor: palette.white,
    borderRadius: ComponentSpacing.button.borderRadius - 1.5,
    flex: 1,
    justifyContent: "center",
  },
  maskedViewButton: {
    flex: 1,
    justifyContent: "center",
  },
  maskedText: {
    ...TextStyles.h6Medium,
    textAlign: "center",
    backgroundColor: "transparent",
  },
  maskedGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  photoPopupOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
  },
  photoOverlayBackground: { flex: 1 },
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
  lastPhotoOption: { borderBottomWidth: 0 },
  photoOptionText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
  photoOptionIcon: { tintColor: palette.gray400 },
});
