// screens/BabyModalTwo.js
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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import CustomRadioButton from "../components/CustomRadioButton";
import SuccessNotification from "../components/SuccessNotification";

// Icons
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";
import ArrowDown from "../../assets/icons/ArrowDown.svg";

const BabyModalTwo = ({ visible, onClose, onSave, initialData = null }) => {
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
  const [showRelationshipOptions, setShowRelationshipOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Notification states
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // Keyboard listener
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      resetForm();
    }
  }, [visible]);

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

  const handleRelationshipSelect = (option) => {
    setRelationship(option.value);
    setShowRelationshipOptions(false);
  };

  const getRelationshipLabel = () => {
    const selected = relationshipOptions.find(
      (opt) => opt.value === relationship
    );
    return selected ? selected.label : "";
  };

  const hideNotification = () => {
    setShowNotification(false);
    setNotificationMessage("");
  };

  // Variant belirleme
  const getNameVariant = () => {
    if (name.length > 0) return "filled";
    return "empty";
  };

  const getBirthDateVariant = () => {
    if (touched.birthDate && errors.birthDate) return "error";
    if (birthDate.length > 0) return "filled";
    return "empty";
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
              {/* Handle Bar */}
              <View style={styles.handleBarContainer}>
                <View style={styles.handleBar} />
              </View>

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Bebek Bilgileri</Text>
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
                    variant={getNameVariant()}
                    label="Bebeğinizin Adı"
                    placeholder="Bebeğinizin İsmini Yazın"
                    value={name}
                    onChangeText={(text) => handleChange("name", text)}
                  />

                  {/* Birth Date */}
                  <CustomInput
                    variant={getBirthDateVariant()}
                    label="Bebeğinizin Doğum Tarihi"
                    placeholder="GG/AA/YYYY"
                    value={birthDate}
                    onChangeText={(text) => handleChange("birthDate", text)}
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
                    <Text style={styles.labelStyle}>
                      Bebeğinizin Cinsiyeti
                      <Text style={styles.requiredStar}> *</Text>
                    </Text>

                    <View style={styles.genderButtonsRow}>
                      <CustomRadioButton
                        label="Kız"
                        value="female"
                        isSelected={gender === "female"}
                        onPress={() => setGender("female")}
                        variant="female"
                        icon={
                          <Women
                            width={scale(24)}
                            height={scale(24)}
                            color={
                              gender === "female"
                                ? palette.white
                                : palette.gray500
                            }
                          />
                        }
                      />

                      <CustomRadioButton
                        label="Erkek"
                        value="male"
                        isSelected={gender === "male"}
                        onPress={() => setGender("male")}
                        variant="male"
                        icon={
                          <Man
                            width={scale(24)}
                            height={scale(24)}
                            color={
                              gender === "male"
                                ? palette.white
                                : palette.gray500
                            }
                          />
                        }
                      />
                    </View>
                  </View>

                  {/* Custom Relationship Dropdown */}
                  <View style={styles.customDropdownContainer}>
                    <Text style={styles.dropdownLabel}>
                      Bebekle İlişki Durumunuz
                      <Text style={styles.requiredStar}> *</Text>
                    </Text>
                    <TouchableOpacity
                      style={styles.customDropdownButton}
                      onPress={() => {
                        Keyboard.dismiss();
                        setShowRelationshipOptions(true);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownButtonText,
                          !relationship && styles.placeholderText,
                        ]}
                      >
                        {relationship ? getRelationshipLabel() : "Seçiniz"}
                      </Text>
                      <ArrowDown
                        width={20}
                        height={20}
                        stroke={palette.gray500}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Spacer */}
                <View style={{ flex: 1, minHeight: verticalScale(40) }} />
              </ScrollView>

              {/* Bottom Buttons - Her zaman sabit */}
              {!keyboardVisible && (
                <View
                  style={[
                    styles.buttonContainer,
                    {
                      paddingBottom: Math.max(insets.bottom, moderateScale(20)),
                    },
                  ]}
                >
                  <CustomButton
                    title="Bebeğimi Ekle"
                    variant={isFormValid() && !loading ? "active" : "disabled"}
                    onPress={handleSave}
                    disabled={!isFormValid() || loading}
                    style={styles.button}
                    textStyle={styles.saveButtonText}
                  />

                  {/* Gradient Border Button */}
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
        </KeyboardAvoidingView>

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

        {/* Relationship Selection Dropdown */}
        {showRelationshipOptions && (
          <View style={styles.relationshipDropdownOverlay}>
            <TouchableOpacity
              style={styles.relationshipDropdownBackground}
              activeOpacity={1}
              onPress={() => setShowRelationshipOptions(false)}
            />
            <View
              style={[
                styles.relationshipDropdownContainer,
                { top: height * 0.65 },
              ]}
            >
              {relationshipOptions.map((option, index) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.relationshipDropdownOption,
                    index === relationshipOptions.length - 1 &&
                      styles.lastRelationshipDropdownOption,
                  ]}
                  onPress={() => handleRelationshipSelect(option)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.relationshipDropdownOptionText,
                      relationship === option.value &&
                        styles.selectedRelationshipDropdownText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default BabyModalTwo;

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
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
    overflow: "hidden",
  },
  gradientContainer: {
    flex: 1,
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
  },

  // Handle Bar
  handleBarContainer: {
    alignItems: "center",
    paddingTop: verticalScale(12),
  },
  handleBar: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray300,
    borderRadius: scale(2),
  },

  // Header
  header: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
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
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(20),
    flexGrow: 1,
  },

  // Avatar
  avatarContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  avatarCircle: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    justifyContent: "center",
    alignItems: "center",
  },
  babyIcon: {
    width: moderateScale(80),
    height: moderateScale(80),
  },

  // Form
  form: {
    gap: verticalScale(12),
  },

  // Gender
  genderContainer: {
    backgroundColor: "transparent",
    marginVertical: verticalScale(0),
  },
  labelStyle: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },
  requiredStar: {
    color: palette.gray400,
  },
  genderButtonsRow: {
    flexDirection: "row",
    gap: scale(15),
    marginTop: verticalScale(8),
  },

  // Custom Dropdown
  customDropdownContainer: {
    marginVertical: verticalScale(0),
  },
  dropdownLabel: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },
  customDropdownButton: {
    borderWidth: 1,
    borderColor: palette.gray200,
    borderRadius: scale(8),
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    backgroundColor: palette.white,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: verticalScale(44),
  },
  dropdownButtonText: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "left",
    flex: 1,
    color: palette.gray400,
  },
  placeholderText: {
    color: palette.gray300,
  },

  // Buttons - Sabit alt kısım
  buttonContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    gap: moderateScale(12),
  },
  button: {
    width: "100%",
  },
  saveButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
    fontSize: moderateScale(16),
  },
  gradientBorderContainer: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: moderateScale(24),
    padding: 1,
  },
  innerButton: {
    backgroundColor: palette.white,
    borderRadius: moderateScale(22),
    paddingVertical: 0,
    justifyContent: "center",
    height: moderateScale(48),
  },
  maskedViewButton: {
    flex: 1,
    height: "100%",
    justifyContent: "center",
  },
  maskedText: {
    ...TextStyles.h6Medium,
    color: palette.black,
    textAlign: "center",
    backgroundColor: "transparent",
    lineHeight: moderateScale(40),
  },
  maskedGradient: {
    flex: 1,
    height: "100%",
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
    right: scale(30),
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.gray100,
    borderRadius: scale(12),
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
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(18),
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

  // Relationship Dropdown
  relationshipDropdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
  },
  relationshipDropdownBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  relationshipDropdownContainer: {
    position: "absolute",
    left: scale(16),
    right: scale(16),
    backgroundColor: palette.white,
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: palette.gray200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 15,
    overflow: "hidden",
    maxHeight: verticalScale(200),
  },
  relationshipDropdownOption: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(20),
    borderBottomWidth: 1,
    borderBottomColor: palette.gray100,
  },
  lastRelationshipDropdownOption: {
    borderBottomWidth: 0,
  },
  relationshipDropdownOptionText: {
    ...TextStyles.bodyMediumRegular,
    textAlign: "left",
    color: palette.gray400,
  },
  selectedRelationshipDropdownText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
});

