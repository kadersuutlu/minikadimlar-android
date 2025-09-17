import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar as RNStatusBar,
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

import Baby from "../../assets/icons/Add_BabyProfile.png";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const AddYourFirstBabyScreen = () => {
  const navigation = useNavigation();

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [relationship, setRelationship] = useState("");
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);

  const genderOptions = [
    { label: "Kız", value: "kiz", icon: "♀" },
    { label: "Erkek", value: "erkek", icon: "♂" },
  ];

  const relationshipOptions = [
    { label: "Anne", value: "Anne" },
    { label: "Baba", value: "Baba" },
    { label: "Bakıcı", value: "Bakıcı" },
    { label: "Diğer", value: "Diğer" },
  ];

  // Fotoğraf seçme
  const handlePhotoSelect = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ["İptal", "Fotoğraf Çek", "Kütüphaneden Seç"],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) console.log("Kamera seçildi");
          else if (buttonIndex === 2) console.log("Galeri seçildi");
        }
      );
    } else {
      setShowPhotoOptions(true);
    }
  };

  // Input değişiklikleri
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
        birthDate: "Lütfen bu alanı doldurun",
      }));
    }
  };

  const isFormValid = () =>
    name.trim() !== "" &&
    birthDate.trim() !== "" &&
    gender !== null &&
    relationship !== "";

  const handleSubmit = () => {
    if (isFormValid()) {
      console.log("Form submitted:", { name, birthDate, gender, relationship });
      navigation.navigate("Home");
    } else {
      const newErrors = {};
      const newTouched = {};
      if (!birthDate.trim()) {
        newErrors.birthDate = "Lütfen bu alanı doldurun";
        newTouched.birthDate = true;
      }
      setErrors(newErrors);
      setTouched(newTouched);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <RNStatusBar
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
          nestedScrollEnabled={true} // ✅ Android’de dropdown listesi kayması
        >
          <Text
            style={[
              Typography.styles.h6SemiBold,
              {
                textAlign: "center",
                marginBottom: verticalScale(40),
                color: Colors.neutral?.[500] || "#363F48",
                fontSize: moderateScale(Typography.styles.h6SemiBold.fontSize),
              },
            ]}
          >
            Bebek Bilgileri
          </Text>

          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={["#E8F4FD", "#F0E8FD", "#FDE8F4"]}
              style={styles.avatarCircle}
            >
              <TouchableOpacity onPress={handlePhotoSelect}>
                <Image source={Baby} style={styles.babyImage} />
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <CustomInput
              label="Bebeğinizin Adı"
              value={name}
              onChangeText={(text) => handleChange("name", text)}
              onBlur={() => handleBlur("name")}
              required
              labelStyle={[
                Typography.styles.labelMedium,
                { fontSize: moderateScale(14) },
              ]}
              style={styles.inputWrapper}
            />

            <CustomInput
              label="Bebeğinizin Doğum Tarihi"
              value={birthDate}
              onChangeText={(text) => handleChange("birthDate", text)}
              onBlur={() => handleBlur("birthDate")}
              required
              labelStyle={[
                Typography.styles.labelMedium,
                { fontSize: moderateScale(14) },
              ]}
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
              style={styles.inputWrapper}
              keyboardType="numeric"
              returnKeyType="done"
              maxLength={10}
              disableErrorBorder={true}
            />

            {/* Gender */}
            <View style={styles.radioWrapper}>
              <Text
                style={[
                  Typography.styles.labelMedium,
                  {
                    fontSize: moderateScale(14),
                    marginBottom: verticalScale(8),
                  },
                ]}
              >
                Bebeğinizin Cinsiyeti{" "}
                <Text style={{ color: "#5E656D" }}>*</Text>
              </Text>
              <View style={styles.genderContainer}>
                {genderOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.genderOption,
                      gender === opt.value &&
                        (opt.value === "kiz"
                          ? styles.genderSelectedGirl
                          : styles.genderSelectedBoy),
                    ]}
                    onPress={() => setGender(opt.value)}
                  >
                    <Text style={styles.genderIcon}>{opt.icon}</Text>
                    <Text
                      style={[
                        styles.genderText,
                        {
                          color:
                            gender === opt.value
                              ? "#FFFFFF"
                              : Colors.neutral?.[800],
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Relationship */}
            <View style={styles.dropdownWrapper}>
              <Text
                style={[
                  Typography.styles.labelMedium,
                  {
                    fontSize: moderateScale(14),
                    marginBottom: verticalScale(8),
                  },
                ]}
              >
                Bebekle İlişki Durumunuz{" "}
                <Text style={{ color: "#5E656D" }}>*</Text>
              </Text>
              <CustomDropdown
                value={relationship}
                onSelect={(item) => handleChange("relationship", item.value)}
                options={relationshipOptions}
                direction="down" // ✅ her zaman aşağı açılması için
                showPlaceholder={false} // ✅ placeholder kaldırıldı
              />
            </View>

            {/* Submit */}
            <View style={styles.buttonContainer}>
              <CustomButton
                title="Bebeğimi Ekle"
                variant={isFormValid() ? "active" : "desible"}
                onPress={handleSubmit}
                disabled={!isFormValid()}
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
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradientContainer: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(60),
    minHeight: height - verticalScale(150),
  },
  avatarContainer: { alignItems: "center", marginBottom: verticalScale(40) },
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
  form: { gap: verticalScale(24) },
  inputWrapper: { marginBottom: 0 },
  radioWrapper: { marginBottom: 0 },
  genderContainer: { flexDirection: "row", gap: moderateScale(12) },
  genderOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.neutral?.[200] || "#CCC",
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(12),
    minHeight: moderateScale(50),
  },
  genderSelectedGirl: { backgroundColor: "#FF6B9D", borderColor: "#FF6B9D" },
  genderSelectedBoy: { backgroundColor: "#4A90E2", borderColor: "#4A90E2" },
  genderIcon: { fontSize: moderateScale(18), marginRight: moderateScale(8) },
  genderText: { fontSize: moderateScale(16), fontWeight: "500" },
  dropdownWrapper: {
    overflow: "visible",
    zIndex: 10000,
    position: "relative",
    elevation: 10000,
  },
  buttonContainer: { marginTop: verticalScale(24) },
});

export default AddYourFirstBabyScreen;
