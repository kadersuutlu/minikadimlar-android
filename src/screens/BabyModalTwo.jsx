import React, { useState, useEffect } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActionSheetIOS,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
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

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const BabyModalTwo = ({ visible, onClose, onSave, initialData = null }) => {
  const insets = useSafeAreaInsets();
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

  // Notification state'leri
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // Initial data'yı form'a doldur
  useEffect(() => {
    // if (initialData && visible) {
    //   setName(initialData.name || "");
    //   setBirthDate(
    //     initialData.birthDate ? formatDateForDisplay(initialData.birthDate) : ""
    //   );
    //   setGender(initialData.gender || null);
    //   setRelationship(initialData.relationship || "");
    //   setPhoto(initialData.photo || null);
    // } else if (visible && !initialData) {
    //   // Modal açıldığında ve initialData yoksa formu temizle
    //   resetForm();
    // }
    if (visible) {
      resetForm();
    }
  }, [visible]);

  // Tarih formatını GG/AA/YYYY formatına çevir
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "";
    // YYYY-MM-DD formatını GG/AA/YYYY formatına çevir
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const genderOptions = [
    {
      label: "Kız",
      value: "female",
      icon: <Women width={24} height={24} />,
      labelStyle: Typography.styles.h7Regular,
    },
    {
      label: "Erkek",
      value: "male",
      icon: <Man width={24} height={24} />,
      labelStyle: Typography.styles.h7Regular,
    },
  ];

  const relationshipOptions = [
    { label: "Anne", value: "mother" },
    { label: "Baba", value: "father" },
    { label: "Bakıcı", value: "caregiver" },
    { label: "Diğer", value: "other" },
  ];

  const handlePhotoSelect = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ["İptal", "Fotoğraf Çek", "Kütüphaneden Seç"],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            handleCameraSelect();
          } else if (buttonIndex === 2) {
            handleGallerySelect();
          }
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
        ...(initialData && { id: initialData.id }), // Eğer düzenleme modundaysa ID'yi koru
        name: name.trim(),
        birthDate: convertBirthDate(birthDate),
        gender: gender,
        relationship: relationship,
        photo: photo,
      };

      await onSave(babyData);

      // Success notification göster
      const successMessage = initialData
        ? "Bebeğinizin bilgileri başarı ile güncellendi"
        : "Bebek başarı ile eklendi";

      setNotificationMessage(successMessage);
      setShowNotification(true);

      // Notification 5 saniye sonra modal'ı kapatacak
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
        <View style={styles.container}>
          <LinearGradient
            colors={["#FFFFFF", "#FCEDF0"]}
            locations={[0.38, 0.89]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.gradientContainer}
          >
            <SafeAreaView style={styles.safeArea} edges={["top"]}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Bebek Bilgileri</Text>
              </View>
            </SafeAreaView>

            <ScrollView
              style={[styles.scrollView]}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
              bounces={false}
              scrollEnabled={true}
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
                <CustomInput
                  label="Bebeğinizin Adı"
                  placeholder="Bebeğinizin İsmini Yazın"
                  placeholderTextColor={Colors.neutral[300]}
                  value={name}
                  onChangeText={(text) => handleChange("name", text)}
                  onBlur={() => handleBlur("name")}
                  required
                  labelStyle={[Typography.styles.labelMedium]}
                />

                <CustomInput
                  label="Bebeğinizin Doğum Tarihi"
                  placeholder="GG/AA/YYYY"
                  value={birthDate}
                  onChangeText={(text) => handleChange("birthDate", text)}
                  onBlur={() => handleBlur("birthDate")}
                  required
                  labelStyle={[Typography.styles.labelMedium]}
                  errorMessage={
                    touched.birthDate && errors.birthDate
                      ? errors.birthDate
                      : ""
                  }
                  keyboardType="numeric"
                  returnKeyType="done"
                  maxLength={10}
                  disableErrorBorder={true}
                />

                {/* Gender Radio Button */}
                <View style={styles.genderContainer}>
                  <CustomRadioButton
                    label="Bebeğinizin Cinsiyeti"
                    labelStyle={[Typography.styles.labelMedium]}
                    options={genderOptions}
                    selectedValue={gender}
                    onSelect={setGender}
                    required={true}
                    horizontal={true}
                  />
                </View>

                {/* Custom Relationship Dropdown */}
                <View style={styles.customDropdownContainer}>
                  <Text
                    style={[
                      Typography.styles.labelMedium,
                      styles.dropdownLabel,
                    ]}
                  >
                    Bebekle İlişki Durumunuz
                    <Text style={styles.required}> *</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.customDropdownButton}
                    onPress={() => setShowRelationshipOptions(true)}
                  >
                    <Text
                      style={[
                        Typography.styles.bodyLargeRegular,
                        styles.dropdownButtonText,
                        !relationship && styles.placeholderText,
                      ]}
                    >
                      {relationship ? getRelationshipLabel() : "Seçiniz"}
                    </Text>
                    <ArrowDown width={20} height={20} stroke="#363F48" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Ekstra boşluk */}
              <View style={styles.extraSpacing} />
            </ScrollView>

            {/* Alt Butonlar */}
            <View
              style={[
                styles.buttonContainer,
                { paddingBottom: insets.bottom + moderateScale(20) },
              ]}
            >
              <CustomButton
                title="Bebeğimi Ekle"
                variant={isFormValid() && !loading ? "active" : "desible"}
                onPress={handleSave}
                disabled={!isFormValid() || loading}
                style={{ width: "100%" }}
                textStyle={[
                  Typography.styles.h5Medium,
                  {
                    color: "white",
                    textAlign: "center",
                    fontSize: moderateScale(16),
                  },
                ]}
              />
              {/* Gradient Border Button */}
              <View style={styles.gradientBorderContainer}>
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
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
                        <Text
                          style={[
                            Typography.styles.h6Medium,
                            styles.maskedText,
                          ]}
                        >
                          Vazgeç
                        </Text>
                      }
                    >
                      <LinearGradient
                        colors={["#6781F5", "#54A2FE"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.maskedGradient}
                      />
                    </MaskedView>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            </View>

            {/* Modal içinde Success Notification */}
            <SuccessNotification
              visible={showNotification}
              message={notificationMessage}
              onHide={hideNotification}
              duration={5000}
            />
          </LinearGradient>
        </View>

        {/* Photo Selection Popup */}
        {showPhotoOptions && Platform.OS === "android" && (
          <View style={styles.photoPopupOverlay}>
            <TouchableOpacity
              style={styles.photoOverlayBackground}
              activeOpacity={1}
              onPress={() => setShowPhotoOptions(false)}
            />
            <View style={styles.photoOptionsContainer}>
              <TouchableOpacity
                style={styles.photoOption}
                onPress={handleCameraSelect}
                activeOpacity={0.7}
              >
                <Text style={styles.photoOptionText}>Fotoğraf Çek</Text>
                <PhotoCamera
                  width={22}
                  height={22}
                  style={styles.photoOptionIcon}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.photoOption, styles.lastPhotoOption]}
                onPress={handleGallerySelect}
                activeOpacity={0.7}
              >
                <Text style={styles.photoOptionText}>Kütüphaneden Seç</Text>
                <Media width={22} height={22} style={styles.photoOptionIcon} />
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
            <View style={styles.relationshipDropdownContainer}>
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
    zIndex: 8000,
  },
  container: {
    height: height * 0.9,
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
  },
  gradientContainer: {
    flex: 1,
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
    position: "relative",
  },
  safeArea: {
    flex: 0,
  },
  header: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(16),
    alignItems: "center",
    marginTop: -32,
  },
  title: {
    ...Typography.styles.h6SemiBold,
    color: Colors.neutral[500],
    marginTop: verticalScale(44),
  },
  scrollView: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(20),
  },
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
  form: {
    gap: verticalScale(12),
  },
  genderContainer: {
    backgroundColor: "transparent",
    marginVertical: verticalScale(0),
  },
  // Custom Dropdown Styles
  customDropdownContainer: {
    marginVertical: verticalScale(0),
  },
  dropdownLabel: {
    marginBottom: verticalScale(4),
  },
  required: {
    color: "#5E656D",
  },
  dropdownButtonText: {
    textAlign: "left",
    flex: 1,
    color: Colors.neutral?.[400] || "#666",
    backgroundColor: "#fff",
  },
  customDropdownButton: {
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#E6E6E6",
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(8),
    paddingHorizontal: moderateScale(16),
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: verticalScale(44),
  },
  placeholderText: {
    color: Colors.neutral?.[300] || "#999",
    backgroundColor: "#fff",
  },
  extraSpacing: {
    height: verticalScale(40),
  },
  buttonContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(16),
    gap: moderateScale(12),
    zIndex: 0,
  },
  button: {
    width: "100%",
  },
  saveButtonText: {
    ...Typography.styles.h6Medium,
    color: "white",
  },
  gradientBorderContainer: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: moderateScale(24),
    padding: 1,
  },
  innerButton: {
    backgroundColor: "#FFF",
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
    color: "black",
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
    backgroundColor: "rgba(252, 237, 240, 0.01)",
  },
  photoOverlayBackground: {
    flex: 1,
  },
  photoOptionsContainer: {
    position: "absolute",
    top: height / 2.7,
    right: moderateScale(30),
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#D7D9DA",
    borderRadius: moderateScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    minWidth: moderateScale(225),
    overflow: "hidden",
  },
  photoOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(18),
    borderBottomWidth: 0.5,
    borderBottomColor: "#D7D9DA",
  },
  lastPhotoOption: {
    borderBottomWidth: 0,
  },
  photoOptionText: {
    ...Typography.styles.bodyMedium,
    color: "#5E656D",
    textDecorationLine: "none",
  },
  photoOptionIcon: {
    tintColor: "#666",
  },
  // Relationship Selection Dropdown (butonun altında açılan)
  relationshipDropdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
    backgroundColor: "rgba(252, 237, 240, 0.1)",
  },
  relationshipDropdownBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  relationshipDropdownContainer: {
    position: "absolute",
    top: height * 0.76,
    left: moderateScale(16),
    right: moderateScale(16),
    backgroundColor: "#FFFFFF", // Tam beyaz
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#DDD",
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
    borderBottomColor: Colors.neutral?.[100] || "#F0F0F0",
  },
  lastRelationshipDropdownOption: {
    borderBottomWidth: 0,
  },
  relationshipDropdownOptionText: {
    ...Typography.styles.bodyMediumRegular,
    textAlign: "left",
    color: "#5E656D",
  },
  selectedRelationshipDropdownText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
    fontWeight: "600",
  },
});
