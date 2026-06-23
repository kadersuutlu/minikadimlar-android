// screens/BabyModal.js
import React, { useState, useEffect, useRef } from "react";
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
  Image,
  Dimensions,
  Animated,
  PanResponder,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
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
import { takePhoto, pickImage } from "../utils/imagePickerHelper";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import CustomRadioButton from "../components/CustomRadioButton";
import CustomDropdown from "../components/CustomDropdown";
import SuccessNotification from "../components/SuccessNotification";

import AddBaby from "../../assets/icons/AddBabyProfile.svg";
import Man from "../../assets/icons/Man.svg";
import Women from "../../assets/icons/Woman.svg";
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";

const isLocalPhotoUri = (uri) => {
  if (!uri) return false;
  return uri.startsWith("file://") || uri.startsWith("content://");
};

const BabyModal = ({ visible, onClose, onSave, initialData }) => {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const stableWindowHeight = useRef(Dimensions.get("window").height).current;
  const sheetTranslateY = useRef(new Animated.Value(0)).current;
  const scrollOffsetY = useRef(0);
  const isClosingRef = useRef(false);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [relationship, setRelationship] = useState("");
  const [photo, setPhoto] = useState(null);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const resetForm = () => {
    setName("");
    setBirthDate("");
    setGender(null);
    setRelationship("");
    setPhoto(null);
    setTouched({});
    setErrors({});
    setShowPhotoOptions(false);
    setShowNotification(false);
    setNotificationMessage("");
  };

  const closeModal = () => {
    Keyboard.dismiss();
    setShowPhotoOptions(false);
    resetForm();
    sheetTranslateY.setValue(0);
    scrollOffsetY.current = 0;
    isClosingRef.current = false;
    onClose();
  };

  const closeModalWithSwipe = () => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;
    Keyboard.dismiss();
    setShowPhotoOptions(false);

    Animated.timing(sheetTranslateY, {
      toValue: stableWindowHeight,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      sheetTranslateY.setValue(0);
      scrollOffsetY.current = 0;
      isClosingRef.current = false;
      resetForm();
      onClose();
    });
  };

  const shouldHandleSwipeDown = (gestureState) => {
    const isDraggingDown = gestureState.dy > 8;
    const isVerticalMove =
      Math.abs(gestureState.dy) > Math.abs(gestureState.dx) * 1.1;

    return isDraggingDown && isVerticalMove && scrollOffsetY.current <= 2;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      onStartShouldSetPanResponderCapture: () => false,

      onMoveShouldSetPanResponder: (_, gestureState) => {
        return shouldHandleSwipeDown(gestureState);
      },

      onMoveShouldSetPanResponderCapture: (_, gestureState) => {
        return shouldHandleSwipeDown(gestureState);
      },

      onPanResponderGrant: () => {
        Keyboard.dismiss();
        sheetTranslateY.stopAnimation();
      },

      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          sheetTranslateY.setValue(gestureState.dy);
        }
      },

      onPanResponderRelease: (_, gestureState) => {
        const shouldClose = gestureState.dy > 70 || gestureState.vy > 0.65;

        if (shouldClose) {
          closeModalWithSwipe();
          return;
        }

        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 3,
          speed: 18,
        }).start();
      },

      onPanResponderTerminate: () => {
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 3,
          speed: 18,
        }).start();
      },
    }),
  ).current;

  useEffect(() => {
    if (visible) {
      sheetTranslateY.setValue(0);
      scrollOffsetY.current = 0;
      isClosingRef.current = false;
    }
  }, [visible, sheetTranslateY]);

  useEffect(() => {
    if (!visible) {
      setPhoto(null);
      return;
    }

    if (initialData) {
      setName(initialData.name || "");

      if (initialData.birthDate) {
        const [year, month, day] = initialData.birthDate.split("-");
        setBirthDate(`${day}/${month}/${year}`);
      } else {
        setBirthDate("");
      }

      setGender(initialData.gender ? initialData.gender.toLowerCase() : null);

      const rel = initialData.relationship || "";
      setRelationship(rel.toLowerCase());

      setPhoto(initialData.photo || null);
      setTouched({});
      setErrors({});
      setShowNotification(false);
      setNotificationMessage("");
    } else {
      resetForm();
    }
  }, [visible, initialData]);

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

    const photoUri = await takePhoto();

    if (photoUri) {
      setPhoto(photoUri);
    }
  };

  const handleGallerySelect = async () => {
    setShowPhotoOptions(false);

    const photoUri = await pickImage();

    if (photoUri) {
      setPhoto(photoUri);
    }
  };

  const validateName = (value) => {
    const trimmed = value.trim();

    if (!trimmed) {
      return "Lütfen bebeğinizin adını girin.";
    }

    if (trimmed.length < 2) {
      return "Bebek adı en az 2 karakter olmalıdır.";
    }

    if (trimmed.length > 30) {
      return "Bebek adı en fazla 30 karakter olabilir.";
    }

    if (/\d/.test(trimmed)) {
      return "Bebek adında rakam bulunamaz. Lütfen sadece harf kullanın.";
    }

    if (!/^[A-Za-zÇĞİÖŞÜçğıöşü\s'-]+$/.test(trimmed)) {
      return "Bebek adında özel karakter kullanılamaz. Sadece harf, boşluk, kesme işareti veya tire kullanabilirsiniz.";
    }

    if (/^[\s'-]+$/.test(trimmed)) {
      return "Lütfen geçerli bir bebek adı girin.";
    }

    return null;
  };

  const parseBirthDate = (dateString) => {
    const parts = dateString.split("/");
    if (parts.length !== 3) return null;

    const [dayText, monthText, yearText] = parts;

    if (
      !dayText ||
      !monthText ||
      !yearText ||
      dayText.length !== 2 ||
      monthText.length !== 2 ||
      yearText.length !== 4
    ) {
      return null;
    }

    const day = parseInt(dayText, 10);
    const month = parseInt(monthText, 10);
    const year = parseInt(yearText, 10);

    if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
      return null;
    }

    if (month < 1 || month > 12) {
      return null;
    }

    if (day < 1 || day > 31) {
      return null;
    }

    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  };

  const validateBirthDate = (dateString) => {
    if (!dateString || dateString.trim() === "") {
      return "Lütfen doğum tarihini girin.";
    }

    const numericOnly = dateString.replace(/\//g, "");

    if (numericOnly.length < 8) {
      return "Lütfen tarihi GG/AA/YYYY formatında girin.";
    }

    const parsed = parseBirthDate(dateString);

    if (!parsed) {
      return "Geçersiz tarih. Lütfen gerçek bir tarih girin.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsed > today) {
      return "Doğum tarihi bugünden ileri bir tarih olamaz.";
    }

    const oldestAllowedDate = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate(),
    );

    if (parsed < oldestAllowedDate) {
      return "Doğum tarihi 18 yıldan daha eski olamaz.";
    }

    return null;
  };

  const validateGender = (value) => {
    if (!value) {
      return "Lütfen bebeğinizin cinsiyetini seçin.";
    }

    return null;
  };

  const validateRelationship = (value) => {
    if (!value) {
      return "Lütfen ilişki durumunuzu seçin.";
    }

    return null;
  };

  const validateField = (field, value) => {
    if (field === "name") return validateName(value);
    if (field === "birthDate") return validateBirthDate(value);
    if (field === "gender") return validateGender(value);
    if (field === "relationship") return validateRelationship(value);
    return null;
  };

  const validateAllFields = () => {
    return {
      name: validateName(name),
      birthDate: validateBirthDate(birthDate),
      gender: validateGender(gender),
      relationship: validateRelationship(relationship),
    };
  };

  const hasValidationErrors = (validationErrors) => {
    return Object.values(validationErrors).some(Boolean);
  };

  const handleGenderSelect = (value) => {
    Keyboard.dismiss();
    setGender(value);
    setTouched((prev) => ({ ...prev, gender: true }));

    const error = validateField("gender", value);
    setErrors((prev) => ({ ...prev, gender: error }));
  };

  const handleChange = (field, value) => {
    if (field === "name") {
      const limitedValue = value.slice(0, 30);

      setName(limitedValue);

      if (touched.name || errors.name || /\d/.test(limitedValue)) {
        const error = validateField("name", limitedValue);
        setErrors((prev) => ({ ...prev, name: error }));
        setTouched((prev) => ({ ...prev, name: true }));
      }

      return;
    }

    if (field === "birthDate") {
      const numericValue = value.replace(/[^0-9]/g, "").slice(0, 8);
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

      if (touched.birthDate || errors.birthDate) {
        const error =
          formattedValue.length === 10 ? validateBirthDate(formattedValue) : null;
        setErrors((prev) => ({ ...prev, birthDate: error }));
      }

      return;
    }

    if (field === "relationship") {
      setRelationship(value);
      setTouched((prev) => ({ ...prev, relationship: true }));

      const error = validateField("relationship", value);
      setErrors((prev) => ({ ...prev, relationship: error }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    const valueMap = {
      name,
      birthDate,
      gender,
      relationship,
    };

    const error = validateField(field, valueMap[field]);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const convertBirthDate = (dateString) => {
    const [day, month, year] = dateString.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  const isFormValid = () => {
    const validationErrors = validateAllFields();
    return !hasValidationErrors(validationErrors) && !loading;
  };

  const handleSave = async () => {
    Keyboard.dismiss();

    const validationErrors = validateAllFields();

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setTouched({
        name: true,
        birthDate: true,
        gender: true,
        relationship: true,
      });
      return;
    }

    setLoading(true);

    try {
      const photoToSend = isLocalPhotoUri(photo) ? photo : null;

      const babyData = {
        id: initialData?.id,
        name: name.trim().replace(/\s{2,}/g, " "),
        birthDate: convertBirthDate(birthDate),
        gender: gender.toUpperCase(),
        relationship: relationship.toUpperCase(),
        photo: photoToSend,
      };

      await onSave(babyData);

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

        setTimeout(() => {
          resetForm();
          sheetTranslateY.setValue(0);
          scrollOffsetY.current = 0;
        }, 50);
      }, 2000);
    } catch (error) {
      console.error("❌ Bebek kaydetme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    closeModal();
  };

  const hideNotification = () => {
    setShowNotification(false);
    setNotificationMessage("");
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleCancel}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {visible && <StatusBar style="light" />}

      <View style={styles.overlay}>
        <View style={styles.modalPositioner}>
          <Animated.View
            {...panResponder.panHandlers}
            style={[
              styles.container,
              {
                height: Math.min(stableWindowHeight * 0.9, 720),
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
          >
            <LinearGradient
              colors={
                palette.gradients.onboarding || [palette.white, "#FCEDF0"]
              }
              locations={[0.38, 0.89]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.gradientContainer}
            >
              <View style={styles.dragArea} {...panResponder.panHandlers}>
                <View style={styles.handleBarContainer}>
                  <View style={styles.handleBar} />
                </View>

                <View style={styles.header}>
                  <Text
                    testID="baby_modal_title"
                    accessibilityLabel="baby_modal_title"
                    style={styles.title}
                  >
                    Bebek Bilgileri
                  </Text>
                </View>
              </View>

              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                nestedScrollEnabled
                bounces
                overScrollMode="always"
                scrollEventThrottle={16}
                onScroll={(event) => {
                  scrollOffsetY.current = event.nativeEvent.contentOffset.y;
                }}
                onScrollEndDrag={(event) => {
                  if (Platform.OS === "ios") {
                    const offsetY = event.nativeEvent.contentOffset.y;
                    if (offsetY < -60) {
                      closeModalWithSwipe();
                    }
                  }
                }}
              >
                <View style={styles.avatarContainer}>
                  <TouchableOpacity
                    testID="baby_modal_photo"
                    accessibilityLabel="baby_modal_photo"
                    onPress={handlePhotoSelect}
                    activeOpacity={0.8}
                  >
                    {photo ? (
                      <Image
                        source={{ uri: photo }}
                        style={styles.avatarImage}
                      />
                    ) : (
                      <View style={styles.avatarCircle}>
                        <AddBaby
                          testID="baby_modal_photo_add_icon"
                          accessibilityLabel="baby_modal_photo_add_icon"
                          width={moderateScale(104)}
                          height={moderateScale(106)}
                        />
                      </View>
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
                    maxLength={30}
                    autoCorrect={false}
                    autoCapitalize="words"
                    spellCheck={false}
                    containerStyle={styles.formControl}
                    helperText={touched.name && errors.name ? errors.name : ""}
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
                    containerStyle={styles.formControl}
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
                        showShadow={false}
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
                        showShadow={false}
                        icon={<Man width={scale(20)} height={scale(20)} />}
                      />
                    </View>

                    {touched.gender && errors.gender ? (
                      <Text style={styles.errorText}>{errors.gender}</Text>
                    ) : null}
                  </View>

                  <View style={styles.dropdownWrapper}>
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
                      style={styles.dropdownField}
                    />

                    {touched.relationship && errors.relationship ? (
                      <Text style={styles.errorText}>
                        {errors.relationship}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.scrollBottomSpacer} />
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
                  variant={isFormValid() && !loading ? "active" : "disabled"}
                  onPress={handleSave}
                  disabled={!isFormValid() || loading}
                  fullWidth
                />

                <CustomButton
                  testID="baby_modal_cancel_button"
                  accessibilityLabel="baby_modal_cancel_button"
                  title="Vazgeç"
                  variant="off"
                  onPress={handleCancel}
                  disabled={loading}
                  fullWidth
                  style={styles.cancelButton}
                  textStyle={styles.cancelButtonText}
                />
              </View>

              <SuccessNotification
                visible={showNotification}
                message={notificationMessage}
                onHide={hideNotification}
                duration={2000}
              />
            </LinearGradient>
          </Animated.View>
        </View>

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
      </View>
    </Modal>
  );
};

export default BabyModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },

  modalPositioner: {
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

  dragArea: {
    paddingBottom: VerticalSpacing.xs,
  },

  handleBarContainer: {
    alignItems: "center",
    paddingTop: VerticalSpacing.xs,
  },

  handleBar: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: palette.gray300,
    borderRadius: scale(2),
  },

  header: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.sm,
    alignItems: "center",
  },

  title: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing.md,
    flexGrow: 1,
  },

  avatarContainer: {
    alignItems: "center",
    marginBottom: VerticalSpacing.md,
  },

  avatarCircle: {
    width: moderateScale(104),
    height: moderateScale(106),
    justifyContent: "center",
    alignItems: "center",
  },

  avatarImage: {
    width: moderateScale(104),
    height: moderateScale(104),
    borderRadius: moderateScale(52),
    backgroundColor: palette.gray100,
  },

  form: {
    gap: VerticalGap.sm,
  },

  formControl: {
    minHeight: verticalScale(48),
    borderRadius: scale(8),
  },

  genderContainer: {
    marginBottom: 0,
  },

  labelStyle: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(6),
  },

  genderButtonsRow: {
    flexDirection: "row",
    gap: Gap.sm,
  },

  dropdownWrapper: {
    marginBottom: 0,
  },

  dropdownField: {
    marginBottom: 0,
  },

  errorText: {
    ...TextStyles.bodySmallRegular,
    color: palette.error500 || "#EF4444",
    marginTop: VerticalSpacing["2xs"],
  },

  scrollBottomSpacer: {
    flex: 1,
    minHeight: VerticalSpacing.xl,
  },

  buttonContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.sm,
    gap: VerticalGap.sm,
    backgroundColor: "transparent",
  },

  cancelButton: {
    borderWidth: scale(1),
    borderColor: palette.blue500,
    backgroundColor: palette.white,
  },

  cancelButtonText: {
    color: palette.blue500,
  },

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