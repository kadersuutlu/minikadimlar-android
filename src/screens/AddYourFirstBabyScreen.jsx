import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Platform,
  ActionSheetIOS,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import CustomDropdown from "../components/CustomDropdown";
import CustomRadioButton from "../components/CustomRadioButton";
import { useAuth } from "../contex/AuthContext";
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

const AddYourFirstBabyScreen = () => {
  const navigation = useNavigation();
  const { addBaby } = useAuth();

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

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FCEDF0" : "transparent"}
        barStyle="dark-content"
      />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          bounces={false}
          overScrollMode="never"
          nestedScrollEnabled={true}
        >
          <Text
            style={[
              Typography.styles.h6SemiBold,
              {
                textAlign: "center",
                marginBottom: verticalScale(36),
                color: Colors.neutral?.[500] || "#363F48",
                fontSize: moderateScale(Typography.styles.h6SemiBold.fontSize),
              },
            ]}
          >
            Bebek Bilgileri
          </Text>

          <View style={styles.pageContainer}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <TouchableOpacity onPress={handlePhotoSelect}>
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
                  touched.birthDate && errors.birthDate ? errors.birthDate : ""
                }
                errorTextStyle={[
                  Typography.styles.labelSmallRegular,
                  {
                    marginTop: verticalScale(4),
                    lineHeight: moderateScale(16),
                    fontSize: moderateScale(12),
                  },
                ]}
                keyboardType="numeric"
                returnKeyType="done"
                maxLength={10}
                disableErrorBorder={true}
              />

              <CustomRadioButton
                label="Bebeğinizin Cinsiyeti"
                labelStyle={[Typography.styles.labelMedium]}
                options={genderOptions}
                selectedValue={gender}
                onSelect={setGender}
                required={true}
                horizontal={true}
              />

              <CustomDropdown
                label="Bebekle İlişki Durumunuz"
                labelStyle={[Typography.styles.labelMedium]}
                required={true}
                value={relationship}
                onSelect={(item) => handleChange("relationship", item.value)}
                options={relationshipOptions}
                showPlaceholder={false}
                selectedTextStyle={[
                  Typography.styles.bodyLargeRegular,
                  { color: Colors.neutral[400] },
                ]}
                unselectedTextStyle={[
                  Typography.styles.bodyMediumRegular,
                  { color: Colors.neutral[400] },
                ]}
              />

              <View style={styles.buttonContainer}>
                <CustomButton
                  title="Bebeğimi Ekle"
                  variant={isFormValid() && !loading ? "active" : "desible"}
                  onPress={handleSubmit}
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
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>

      {/* Overlay + Popup */}
      {showPhotoOptions && (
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
              <Media width={22} height={22} style={styles.photoOptionIcon} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};
export default AddYourFirstBabyScreen;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  topSafeArea: { flex: 0, backgroundColor: "#FFFFFF" },
  bottomSafeArea: { flex: 0, backgroundColor: "transparent" },
  gradientContainer: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(0),
    paddingBottom: verticalScale(36),
    minHeight: height - verticalScale(150),
  },
  pageContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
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
  form: { gap: verticalScale(16) },
  buttonContainer: { marginTop: verticalScale(102) },

  // Overlay
  darkOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  // Popup
  // Popup container'ı sağa kaydır ve yüksekliği azalt
  // Popup container'ı daha geniş yap
  photoOptionsContainer: {
    position: "absolute",
    top: height / 3.2,
    right: moderateScale(40),
    backgroundColor: "white",
    borderWidth: 1,
    bordrColor: "#D7D9DA",
    borderRadius: moderateScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    minWidth: moderateScale(216), // 200'den 260'a artır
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
    borderBottomColor: "#eee",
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
