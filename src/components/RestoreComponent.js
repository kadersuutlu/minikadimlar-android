import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { useAuth } from "../context/AuthContext";

const RestoreComponent = () => {
  const { restoreData, backupData } = useAuth();
  const [backupText, setBackupText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRestore = async () => {
    if (!backupText.trim()) {
      Alert.alert("Uyarı", "Lütfen backup verisini girin!");
      return;
    }

    setLoading(true);
    const result = await restoreData(backupText);
    setLoading(false);

    if (result.success) {
      Alert.alert("Başarılı", "Veriler başarıyla geri yüklendi!");
      setBackupText("");
    } else {
      Alert.alert("Hata", result.error);
    }
  };

  const handleBackup = async () => {
    const result = await backupData();
    if (result.success) {
      Alert.alert(
        "Backup Alındı",
        "Backup konsola yazdırıldı! Metro konsolunu (terminal) kontrol edin ve veriyi kopyalayın.",
        [{ text: "Tamam" }]
      );
    } else {
      Alert.alert("Hata", result.error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Veri Yedekleme & Geri Yükleme</Text>

        {/* Backup Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backup Al</Text>
          <Text style={styles.description}>
            Mevcut verilerinizin yedeğini alın
          </Text>
          <TouchableOpacity style={styles.backupButton} onPress={handleBackup}>
            <Text style={styles.backupButtonText}>Backup Al</Text>
          </TouchableOpacity>
        </View>

        {/* Restore Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verileri Geri Yükle</Text>
          <Text style={styles.description}>
            Backup verinizi aşağıya yapıştırın
          </Text>

          <TextInput
            multiline
            placeholder="Backup JSON verisini buraya yapıştırın..."
            value={backupText}
            onChangeText={setBackupText}
            style={styles.textInput}
            numberOfLines={8}
          />

          <TouchableOpacity
            style={[styles.restoreButton, loading && styles.disabledButton]}
            onPress={handleRestore}
            disabled={loading}
          >
            <Text style={styles.restoreButtonText}>
              {loading ? "Geri Yükleniyor..." : "Verileri Geri Yükle"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.warning}>
          ⚠️ Bu işlem mevcut tüm verilerinizi değiştirecektir!
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
  },
  section: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
  },
  backupButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  backupButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    minHeight: 120,
    textAlignVertical: "top",
    fontSize: 12,
    backgroundColor: "#fafafa",
  },
  restoreButton: {
    backgroundColor: "#2196F3",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 15,
  },
  restoreButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  warning: {
    textAlign: "center",
    color: "#FF9800",
    fontSize: 12,
    fontStyle: "italic",
    marginTop: 10,
  },
});

export default RestoreComponent;
