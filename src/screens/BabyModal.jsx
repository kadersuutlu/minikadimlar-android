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
    setShowNotification(false);
    setNotificationMessage("");
  };

  const closeModal = () => {
    Keyboard.dismiss();
    setShowPhotoOptions(false);
    resetForm();
    sheetTranslateY.setValue(0);
    scrollOffsetY.current = 0;
    onClose();
  };

  const closeModalWithSwipe = () => {
    Keyboard.dismiss();
    setShowPhotoOptions(false);

    Animated.timing(sheetTranslateY, {
      toValue: stableWindowHeight,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      sheetTranslateY.setValue(0);
      scrollOffsetY.current = 0;
      resetForm();
      onClose();
    });
  };

  const shouldHandleSwipeDown = (gestureState) => {
    const isDraggingDown = gestureState.dy > 10;
    const isVerticalMove =
      Math.abs(gestureState.dy) > Math.abs(gestureState.dx) * 1.2;

    return isDraggingDown && isVerticalMove && scrollOffsetY.current <= 0;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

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
        const shouldClose = gestureState.dy > 90 || gestureState.vy > 0.8;

        if (shouldClose) {
          closeModalWithSwipe();
          return;
        }

        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();
      },

      onPanResponderTerminate: () => {
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();
      },
    }),
  ).current;

  useEffect(() => {
    if (visible) {
      sheetTranslateY.setValue(0);
      scrollOffsetY.current = 0;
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

  const handleGenderSelect = (value) => {
    Keyboard.dismiss();
    setGender(value);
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
      setName(value);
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

      if (errors.birthDate) {
        setErrors((prev) => ({ ...prev, birthDate: null }));
      }
    }

    if (field === "relationship") {
      setRelationship(value);
    }

    if (field !== "birthDate" && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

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

  const isFormValid = () => {
    return (
      name.trim() !== "" &&
      birthDate.trim() !== "" &&
      gender !== null &&
      relationship !== ""
    );
  };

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

    const birthDateError = validateBirthDate(birthDate);

    if (birthDateError) {
      setErrors((prev) => ({ ...prev, birthDate: birthDateError }));
      setTouched((prev) => ({ ...prev, birthDate: true }));
      return;
    }

    setLoading(true);

    try {
      const photoToSend = isLocalPhotoUri(photo) ? photo : null;

      const babyData = {
        id: initialData?.id,
        name: name.trim(),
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

              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="none"
                nestedScrollEnabled
                bounces={false}
                scrollEventThrottle={16}
                onScroll={(event) => {
                  scrollOffsetY.current = event.nativeEvent.contentOffset.y;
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
                    containerStyle={styles.formControl}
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
                    style={styles.dropdownField}
                  />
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
    height: verticalScale(48),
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

  dropdownField: {
    marginBottom: 0,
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