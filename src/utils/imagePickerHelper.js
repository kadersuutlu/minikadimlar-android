// utils/imagePickerHelper.js
import * as ImagePicker from "expo-image-picker";
import { Platform, Alert } from "react-native";

/**
 * Kamera iznini kontrol et ve iste
 */
export const requestCameraPermission = async () => {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Kamera İzni Gerekli",
        "Fotoğraf çekebilmek için kamera iznine ihtiyacımız var.",
        [{ text: "Tamam" }],
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("Kamera izni hatası:", error);
    return false;
  }
};

/**
 * Galeri iznini kontrol et ve iste
 */
export const requestMediaLibraryPermission = async () => {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Galeri İzni Gerekli",
        "Galeriden fotoğraf seçebilmek için izin gerekli.",
        [{ text: "Tamam" }],
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("Galeri izni hatası:", error);
    return false;
  }
};

/**
 * Kameradan fotoğraf çek (sıkıştırılmış)
 * @returns {Promise<string|null>} Fotoğraf URI veya null
 */
export const takePhoto = async () => {
  try {
    // İzin kontrolü
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return null;

    // Fotoğraf çek
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Kare görüntü (bebek profil fotosu için)
      quality: 0.7, // %70 kalite (sıkıştırma)
      base64: false,
    });

    if (result.canceled) {
      return null;
    }

    console.log("📷 Fotoğraf çekildi:", result.assets[0].uri);
    return result.assets[0].uri;
  } catch (error) {
    console.error("Fotoğraf çekme hatası:", error);
    Alert.alert("Hata", "Fotoğraf çekilirken bir hata oluştu.");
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
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return null;

    // Fotoğraf seç
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Kare görüntü
      quality: 0.7, // %70 kalite (sıkıştırma)
      base64: false,
    });

    if (result.canceled) {
      return null;
    }

    console.log("🖼️ Fotoğraf seçildi:", result.assets[0].uri);
    return result.assets[0].uri;
  } catch (error) {
    console.error("Fotoğraf seçme hatası:", error);
    Alert.alert("Hata", "Fotoğraf seçilirken bir hata oluştu.");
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

    if (blob.size > MAX_SIZE) {
      Alert.alert(
        "Dosya Çok Büyük",
        "Lütfen 5MB'dan küçük bir fotoğraf seçin.",
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("Fotoğraf doğrulama hatası:", error);
    return true; // Hata durumunda devam et
  }
};
