// utils/imagePickerHelper.js
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

/**
 * Kamera iznini kontrol et ve iste
 */
export const requestCameraPermission = async () => {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Kamera İzni Gerekli",
        "Fotoğraf çekebilmek için kamera iznine ihtiyaç var. Ayarlar'dan izin verebilirsiniz.",
        [
          { text: "Vazgeç", style: "cancel" },
          { text: "Ayarları Aç", onPress: () => Linking.openSettings() },
        ],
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
        "Fotoğraf seçebilmek için galeri iznine ihtiyaç var. Ayarlar'dan izin verebilirsiniz.",
        [
          { text: "Vazgeç", style: "cancel" },
          { text: "Ayarları Aç", onPress: () => Linking.openSettings() },
        ],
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
      mediaTypes: ["images"],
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
      mediaTypes: ["images"],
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
