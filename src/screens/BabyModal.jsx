import React, { useState } from "react";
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
import CustomDropdown from "../components/CustomDropdown";
import CustomRadioButton from "../components/CustomRadioButton";

// Icons
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const BabyModal = ({ visible, onClose, onSave }) => {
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
        name: name.trim(),
        birthDate: convertBirthDate(birthDate),
        gender: gender,
        relationship: relationship,
        photo: photo,
      };

      await onSave(babyData);
      resetForm();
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
  };

  const handleCancel = () => {
    resetForm();
    onClose();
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
              style={[styles.scrollView, { overflow: "visible" }]}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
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

                {/* Dropdown için özel container */}
                <View style={styles.dropdownContainer}>
                  <CustomDropdown
                    label="Bebekle İlişki Durumunuz"
                    labelStyle={[Typography.styles.labelMedium]}
                    required={true}
                    value={relationship}
                    onSelect={(item) =>
                      handleChange("relationship", item.value)
                    }
                    options={relationshipOptions}
                    showPlaceholder={false}
                  />
                </View>
              </View>

              {/* Dropdown seçenekleri için ekstra boşluk */}
              <View style={styles.dropdownSpacing} />
            </ScrollView>

            {/* Photo Selection Popup for Android */}

            {/* Alt Butonlar */}
            <View
              style={[
                styles.buttonContainer,
                { paddingBottom: insets.bottom + moderateScale(20) },
              ]}
            >
              <CustomButton
                title="Değişiklikleri Kaydet"
                variant="active"
                onPress={handleSave}
                disabled={!isFormValid() || loading}
                style={styles.button}
                textStyle={styles.saveButtonText}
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
          </LinearGradient>
          {showPhotoOptions && Platform.OS === "android" && (
            <View style={StyleSheet.absoluteFill}>
              <TouchableOpacity
                style={styles.darkOverlay}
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
                  <Media
                    width={22}
                    height={22}
                    style={styles.photoOptionIcon}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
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
  container: {
    height: height * 0.9,
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
  },
  gradientContainer: {
    flex: 1,
    borderTopLeftRadius: moderateScale(32),
    borderTopRightRadius: moderateScale(32),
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
    gap: verticalScale(16),
  },
  genderContainer: {
    zIndex: 5,
    elevation: 5,
    backgroundColor: "transparent",
    marginVertical: verticalScale(8),
  },
  // Dropdown için özel container
  dropdownContainer: {
    zIndex: 10000,
    elevation: 10000,
    position: "relative",
    marginTop: verticalScale(50),
  },
  // Dropdown seçenekleri için ekstra boşluk
  dropdownSpacing: {
    height: verticalScale(10),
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
  // Photo Popup Styles (same as AddYourFirstBabyScreen)
  darkOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
  },

  photoOptionsContainer: {
    position: "absolute",
    top: height / 3.2,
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
    minWidth: moderateScale(225), // 200'den 260'a artır
    overflow: "hidden",
    zIndex: 30,
  },

  // Seçenekler arası boşluğu azalt
  photoOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: moderateScale(10), // 12'den 10'a azalt
    paddingHorizontal: moderateScale(18), // 16'dan 18'e artır
    borderBottomWidth: 0.5, // Border'ı ince yap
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
});
