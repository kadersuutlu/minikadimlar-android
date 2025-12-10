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

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import CustomDropdown from "../components/CustomDropdown";
import CustomRadioButton from "../components/CustomRadioButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";

const AddYourFirstBabyScreen = () => {
  const navigation = useNavigation();
  const { addBaby } = useAuth();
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

  // Dropdown options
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

  const handleSubmit = async () => {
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

      const result = await addBaby(babyData);

      if (result.success) {
        console.log("Bebek başarıyla eklendi:", result.baby);
        navigation.navigate("Main", { screen: "HomeTab" });
      } else {
        console.error("Bebek ekleme hatası:", result.error);
      }
    } catch (error) {
      console.error("Bebek ekleme hatası:", error);
    } finally {
      setLoading(false);
    }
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
    <View style={styles.root}>
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FCEDF0" : "transparent"}
        barStyle="dark-content"
        translucent={Platform.OS === "android"}
      />

      <LinearGradient
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={[
              styles.scrollContent,
              { minHeight: height - verticalScale(150) },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            bounces={false}
            overScrollMode="never"
            nestedScrollEnabled={true}
          >
            {/* Title */}
            <Text style={styles.pageTitle}>Bebek Bilgileri</Text>

            <View style={styles.pageContainer}>
              {/* Avatar */}
              <View style={styles.avatarContainer}>
                <TouchableOpacity
                  onPress={handlePhotoSelect}
                  activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
                >
                  <LinearGradient
                    colors={["#E8F4FD", "#F0E8FD", "#FDE8F4"]}
                    style={styles.avatarCircle}
                  >
                    <AddBaby style={styles.babyImage} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Form */}
              <View style={styles.form}>
                {/* Baby Name Input */}
                <CustomInput
                  variant={getNameVariant()}
                  label="Bebeğinizin Adı"
                  placeholder="Bebeğinizin İsmini Yazın"
                  value={name}
                  onChangeText={(text) => handleChange("name", text)}
                />

                {/* Birth Date Input */}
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

                {/* Gender Selection - Using CustomRadioButton */}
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
                            gender === "male" ? palette.white : palette.gray500
                          }
                        />
                      }
                    />
                  </View>
                </View>

                {/* Relationship Dropdown */}
                <CustomDropdown
                  label="Bebekle İlişki Durumunuz"
                  required={true}
                  placeholder="Seçiniz"
                  value={relationship}
                  onValueChange={(value) => handleChange("relationship", value)}
                  options={relationshipOptions}
                />

                {/* Submit Button */}
                <View style={styles.buttonContainer}>
                  <CustomButton
                    title="Bebeğimi Ekle"
                    variant={isFormValid() && !loading ? "active" : "disabled"}
                    onPress={handleSubmit}
                    disabled={!isFormValid() || loading}
                    style={styles.submitButton}
                    textStyle={styles.submitButtonText}
                  />
                </View>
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
          <View style={[styles.photoOptionsContainer, { top: height / 3.2 }]}>
            <TouchableOpacity
              style={styles.photoOption}
              onPress={handleCameraSelect}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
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
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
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
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  root: {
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
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(0),
    paddingBottom: verticalScale(36),
  },
  pageContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },

  // ==================== Title ====================
  pageTitle: {
    ...TextStyles.h6SemiBold,
    textAlign: "center",
    marginBottom: verticalScale(36),
    color: palette.gray500,
  },

  // ==================== Avatar ====================
  avatarContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
    position: "relative",
  },
  avatarCircle: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  babyImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
  },

  // ==================== Form ====================
  form: {
    gap: verticalScale(16),
  },
  labelStyle: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },
  requiredStar: {
    color: palette.red || "#D03E3E",
  },

  // ==================== Gender Selection ====================
  genderContainer: {
    marginBottom: verticalScale(0),
  },
  genderButtonsRow: {
    flexDirection: "row",
    gap: scale(15),
    marginTop: verticalScale(8),
  },

  // ==================== Button ====================
  buttonContainer: {
    marginTop: verticalScale(102),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
    fontSize: moderateScale(16),
  },

  // ==================== Photo Options Overlay ====================
  darkOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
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
    zIndex: 30,
  },
  photoOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: moderateScale(10),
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
});

export default AddYourFirstBabyScreen;
