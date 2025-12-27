// screens/BabyModal.js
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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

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
import CustomRadioButton from "../components/CustomRadioButton";
import CustomDropdown from "../components/CustomDropdown";
import SuccessNotification from "../components/SuccessNotification";

// Icons
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";

const BabyModal = ({ visible, onClose, onSave, initialData = null }) => {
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

  // Keyboard state
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Notification states
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // Bottom padding
  const bottomPadding =
    Platform.OS === "android" ? VerticalSpacing.xl : VerticalSpacing.lg;

  // Keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      if (initialData) {
        setName(initialData.name || "");
        setBirthDate(formatDateForDisplay(initialData.birthDate) || "");
        setGender(initialData.gender || null);
        setRelationship(initialData.relationship || "");
        setPhoto(initialData.photo || null);
      } else {
        resetForm();
      }
    }
  }, [visible, initialData]);

  // Format date for display
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const relationshipOptions = [
    { label: "Anne", value: "mother" },
    { label: "Baba", value: "father" },
    { label: "Bakıcı", value: "caregiver" },
    { label: "Diğer", value: "other" },
  ];

  // Photo handlers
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
        }
      );
    } else {
      setShowPhotoOptions(true);
    }
  };

  const handleCameraSelect = () => {
    console.log("Kamera seçildi");
    setPhoto("camera_photo_uri_" + Date.now());
    setShowPhotoOptions(false);
  };

  const handleGallerySelect = () => {
    console.log("Galeri seçildi");
    setPhoto("gallery_photo_uri_" + Date.now());
    setShowPhotoOptions(false);
  };

  // Form handlers
  const handleChange = (field, value) => {
    if (field === "name") setName(value);

    if (field === "birthDate") {
      const numericValue = value.replace(/[^0-9]/g, "");
      let formattedValue = numericValue;

      if (numericValue.length >= 3) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(2)}`;
      }
      if (numericValue.length >= 5) {
        formattedValue = `${numericValue.slice(0, 2)}/${numericValue.slice(
          2,
          4
        )}/${numericValue.slice(4, 8)}`;
      }
      setBirthDate(formattedValue);
    }

    if (field === "relationship") setRelationship(value);

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "birthDate" && !birthDate.trim()) {
      setErrors((prev) => ({
        ...prev,
        birthDate: "Lütfen bu alanı doldurun.",
      }));
    }
  };

  const convertBirthDate = (dateString) => {
    const [day, month, year] = dateString.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  const isFormValid = () =>
    name.trim() !== "" &&
    birthDate.trim() !== "" &&
    gender !== null &&
    relationship !== "";

  const handleSave = async () => {
    Keyboard.dismiss();

    if (!isFormValid()) {
      const newErrors = {};
      const newTouched = {};
      if (!birthDate.trim()) {
        newErrors.birthDate = "Lütfen bu alanı doldurun.";
        newTouched.birthDate = true;
      }
      setErrors(newErrors);
      setTouched(newTouched);
      return;
    }

    setLoading(true);
    try {
      const babyData = {
        ...(initialData && { id: initialData.id }),
        name: name.trim(),
        birthDate: convertBirthDate(birthDate),
        gender: gender,
        relationship: relationship,
        photo: photo,
      };

      await onSave(babyData);

      const successMessage = initialData
        ? "Bebeğinizin bilgileri başarı ile güncellendi"
        : "Bebek başarı ile eklendi";

      setNotificationMessage(successMessage);
      setShowNotification(true);

      setTimeout(() => {
        handleCancel();
      }, 5000);
    } catch (error) {
      console.error("Bebek kaydetme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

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
      presentationStyle="overFullScreen"
    >
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={[styles.container, { height: height * 0.93 }]}>
          <LinearGradient
            colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
            locations={[0.38, 0.89]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.gradientContainer}
          >
            {/* Handle Bar */}
            <View style={styles.handleBarContainer}>
              <View style={styles.handleBar} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Bebek Bilgileri</Text>
            </View>

            {/* ScrollView - Form içeriği */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={[
                styles.scrollContent,
                {
                  paddingBottom: isKeyboardVisible
                    ? VerticalSpacing.md
                    : bottomPadding,
                },
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              nestedScrollEnabled={true}
              bounces={false}
            >
              {/* Avatar */}
              <View style={styles.avatarContainer}>
                <TouchableOpacity onPress={handlePhotoSelect}>
                  <LinearGradient
                    colors={["#E8F4FD", "#F0E8FD", "#FDE8F4"]}
                    style={styles.avatarCircle}
                  >
                    <AddBaby style={styles.babyIcon} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Form */}
              <View style={styles.form}>
                {/* Baby Name */}
                <CustomInput
                  variant="filled"
                  label="Bebeğinizin Adı*"
                  placeholder="Bebeğinizin İsmini Yazın"
                  value={name}
                  onChangeText={(text) => handleChange("name", text)}
                />

                {/* Birth Date */}
                <CustomInput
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

                {/* Gender Radio Buttons */}
                <View style={styles.genderContainer}>
                  <Text style={styles.labelStyle}>Bebeğinizin Cinsiyeti*</Text>
                  <View style={styles.genderButtonsRow}>
                    <CustomRadioButton
                      label="Kız"
                      value="female"
                      isSelected={gender === "female"}
                      onPress={() => setGender("female")}
                      variant="female"
                      icon={<Women width={scale(20)} height={scale(20)} />}
                    />

                    <CustomRadioButton
                      label="Erkek"
                      value="male"
                      isSelected={gender === "male"}
                      onPress={() => setGender("male")}
                      variant="male"
                      icon={<Man width={scale(20)} height={scale(20)} />}
                    />
                  </View>
                </View>

                {/* Relationship Dropdown */}
                <CustomDropdown
                  label="Bebekle İlişki Durumunuz*"
                  required={false}
                  placeholder="Seçiniz"
                  value={relationship}
                  onValueChange={(value) => handleChange("relationship", value)}
                  options={relationshipOptions}
                />
              </View>

              {/* Buttons - Klavye kapalıyken ScrollView içinde göster */}
              {!isKeyboardVisible && (
                <View style={styles.buttonContainerInScroll}>
                  <CustomButton
                    title="Değişiklikleri Kaydet"
                    variant={isFormValid() && !loading ? "active" : "disabled"}
                    onPress={handleSave}
                    disabled={!isFormValid() || loading}
                    fullWidth
                  />

                  {/* Gradient Border Button - Vazgeç */}
                  <View style={styles.gradientBorderContainer}>
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.gradientBorder}
                    >
                      <TouchableOpacity
                        style={styles.innerButton}
                        activeOpacity={0.8}
                        onPress={handleCancel}
                      >
                        <MaskedView
                          style={styles.maskedViewButton}
                          maskElement={
                            <Text style={styles.maskedText}>Vazgeç</Text>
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
              )}
            </ScrollView>

            {/* Buttons - Klavye açıkken sabit göster */}
            {isKeyboardVisible && (
              <View
                style={[
                  styles.buttonContainerFixed,
                  { paddingBottom: VerticalSpacing.sm },
                ]}
              >
                <CustomButton
                  title="Değişiklikleri Kaydet"
                  variant={isFormValid() && !loading ? "active" : "disabled"}
                  onPress={handleSave}
                  disabled={!isFormValid() || loading}
                  fullWidth
                />

                {/* Gradient Border Button - Vazgeç */}
                <View style={styles.gradientBorderContainer}>
                  <LinearGradient
                    colors={palette.gradients.gradient1}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientBorder}
                  >
                    <TouchableOpacity
                      style={styles.innerButton}
                      activeOpacity={0.8}
                      onPress={handleCancel}
                    >
                      <MaskedView
                        style={styles.maskedViewButton}
                        maskElement={
                          <Text style={styles.maskedText}>Vazgeç</Text>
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
            )}

            {/* Success Notification */}
            <SuccessNotification
              visible={showNotification}
              message={notificationMessage}
              onHide={hideNotification}
              duration={5000}
            />
          </LinearGradient>
        </View>

        {/* Photo Selection Popup (Android) */}
        {showPhotoOptions && Platform.OS === "android" && (
          <View style={styles.photoPopupOverlay}>
            <TouchableOpacity
              style={styles.photoOverlayBackground}
              activeOpacity={1}
              onPress={() => setShowPhotoOptions(false)}
            />
            <View style={[styles.photoOptionsContainer, { top: height / 2.7 }]}>
              <TouchableOpacity
                style={styles.photoOption}
                onPress={handleCameraSelect}
                activeOpacity={0.7}
              >
                <Text style={styles.photoOptionText}>Fotoğraf Çek</Text>
                <PhotoCamera
                  width={scale(22)}
                  height={scale(22)}
                  style={styles.photoOptionIcon}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.photoOption, styles.lastPhotoOption]}
                onPress={handleGallerySelect}
                activeOpacity={0.7}
              >
                <Text style={styles.photoOptionText}>Kütüphaneden Seç</Text>
                <Media
                  width={scale(22)}
                  height={scale(22)}
                  style={styles.photoOptionIcon}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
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
    zIndex: 8000,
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

  // Handle Bar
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

  // Header
  header: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
  },
  title: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },

  // ScrollView
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    flexGrow: 1,
  },

  // Avatar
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
  babyIcon: {
    width: moderateScale(70),
    height: moderateScale(70),
  },

  // Form
  form: {
    gap: VerticalGap["2xs"],
  },
  genderContainer: {
    marginBottom: VerticalSpacing.xs,
  },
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

  // Buttons - ScrollView içinde (klavye kapalı)
  buttonContainerInScroll: {
    marginTop: "auto",
    paddingTop: VerticalSpacing.xl,
    gap: VerticalGap.sm,
  },

  // Buttons - Sabit (klavye açık)
  buttonContainerFixed: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.sm,
    gap: VerticalGap.sm,
    backgroundColor: "transparent",
  },

  gradientBorderContainer: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: ComponentSpacing.button.borderRadius,
    padding: 1.5,
  },
  innerButton: {
    backgroundColor: palette.white,
    borderRadius: ComponentSpacing.button.borderRadius - 1.5,
    height: moderateScale(48),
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

  // Photo Popup
  photoPopupOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
  },
  photoOverlayBackground: {
    flex: 1,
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
  },
  photoOptionIcon: {
    tintColor: palette.gray400,
  },
});
