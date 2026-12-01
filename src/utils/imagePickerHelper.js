// utils/imagePickerHelper.js
import * as ImagePicker from "expo-image-picker";
import { Platform, PermissionsAndroid } from "react-native";

/**
 * Kamera iznini kontrol et ve iste (Sistem izin isteği)
 */
export const checkAndRequestCameraPermission = async () => {
  if (Platform.OS === "android") {
    try {
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );

      if (hasPermission) return true;

      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );

      return status === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error("Android kamera izni hatası:", err);
      return false;
    }
  }

  // iOS için
  try {
    const current = await ImagePicker.getCameraPermissionsAsync();
    if (current.status === "granted") return true;

    const requestRes = await ImagePicker.requestCameraPermissionsAsync();
    return requestRes.status === "granted";
  } catch (error) {
    console.error("Kamera izni hatası:", error);
    return false;
  }
};

/**
 * Galeri iznini kontrol et ve iste (Sistem izin isteği)
 */
export const checkAndRequestMediaPermission = async () => {
  if (Platform.OS === "android") {
    // Android 13+ (API 33+) cihazlarda expo-image-picker yerleşik
    // Android Photo Picker (PickVisualMedia) kullandığı için
    // READ_MEDIA_IMAGES iznine gerek yoktur (Google Play politikası).
    if (Platform.Version >= 33) {
      return true;
    }

    try {
      const permission = PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

      const hasPermission = await PermissionsAndroid.check(permission);
      if (hasPermission) return true;

      const status = await PermissionsAndroid.request(permission);
      return status === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error("Android galeri izni hatası:", err);
      return false;
    }
  }

  // iOS için expo-image-picker izin kontrolü
  try {
    const current = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (current.status === "granted") return true;

    const requestRes =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    return requestRes.status === "granted";
  } catch (error) {
    console.error("Galeri izni hatası:", error);
    return false;
  }
};

/**
 * Kamera iznini kontrol et (Geriye uyumluluk için)
 */
export const requestCameraPermission = async () => {
  return await checkAndRequestCameraPermission();
};

/**
 * Galeri iznini kontrol et (Geriye uyumluluk için)
 */
export const requestMediaLibraryPermission = async () => {
  return await checkAndRequestMediaPermission();
};

/**
 * Kameradan doğrudan fotoğraf çek
 */
export const takePhotoDirect = async () => {
  try {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1], // Kare görüntü
      quality: 0.7,
      base64: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error) {
    console.error("Fotoğraf çekme hatası:", error);
    return null;
  }
};

/**
 * Galeriden doğrudan fotoğraf seç
 */
export const pickImageDirect = async () => {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1], // Kare görüntü
      quality: 0.7,
      base64: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error) {
    console.error("Fotoğraf seçme hatası:", error);
    return null;
  }
};

/**
 * Kameradan fotoğraf çek (sıkıştırılmış)
 * @returns {Promise<string|null>} Fotoğraf URI veya null
 */
export const takePhoto = async () => {
  try {
    // İzin kontrolü
    const hasPermission = await checkAndRequestCameraPermission();
    if (!hasPermission) return null;

    return await takePhotoDirect();
  } catch (error) {
    console.error("Fotoğraf çekme hatası:", error);
    return null;
  }
};

/**
 * Galeriden fotoğraf seç (sıkıştırılmış)
 * @returns {Promise<string|null>} Fotoğraf URI veya null
 */
export const pickImage = async () => {
  try {
    // İzin kontrolü
    const hasPermission = await checkAndRequestMediaPermission();
    if (!hasPermission) return null;

    return await pickImageDirect();
  } catch (error) {
    console.error("Fotoğraf seçme hatası:", error);
    return null;
  }
};

/**
 * Fotoğraf boyutunu ve formatını kontrol et
 * @param {string} uri - Fotoğraf URI
 * @returns {Promise<boolean>} Geçerli mi?
 */
export const validateImage = async (uri) => {
  try {
    // Maksimum 5MB
    const MAX_SIZE = 5 * 1024 * 1024;

    // Fetch ile dosya boyutunu al
    const response = await fetch(uri);
    const blob = await response.blob();

    if (blob.size > MAX_SIZE) return false;

    return true;
  } catch (error) {
    console.error("Fotoğraf doğrulama hatası:", error);
    return true; // Hata durumunda devam et
  }
};
