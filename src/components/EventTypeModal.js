import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "../constants/Typography";

const { width } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;

const EventTypeModal = ({ visible, onClose, onSelectType }) => {
  const handleSelect = (type) => {
    onSelectType(type);
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.5}
      backdropColor="#000000"
      animationIn="fadeIn"
      animationOut="fadeOut"
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}
      statusBarTranslucent
      onModalShow={() => {
        StatusBar.setBackgroundColor("rgba(0,0,0,0.5)", true);
      }}
      onModalHide={() => {
        StatusBar.setBackgroundColor("transparent", true);
      }}
    >
      <View style={styles.modalContainer}>
        <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
          {/* Randevu Ekle */}
          <TouchableOpacity
            style={styles.optionButton}
            activeOpacity={0.7}
            onPress={() => handleSelect("randevu")}
          >
            <Text style={styles.optionText}>Randevu Ekle</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Hatırlatıcı Ekle */}
          <TouchableOpacity
            style={styles.optionButton}
            activeOpacity={0.7}
            onPress={() => handleSelect("hatirlatma")}
          >
            <Text style={styles.optionText}>Hatırlatıcı Ekle</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    alignItems: "center",
    margin: 0,
    marginBottom: 200,
  },
  modalContainer: {
    width: width - 32, // Ekran genişliği - (16px * 2 = 32px margin)
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
  },
  safeArea: {
    paddingVertical: 16,
  },
  optionButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  optionText: {
    ...Typography.styles.bodyLargeMedium,
    fontSize: 18,
    lineHeight: 28,
    color: "#363F48",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 20,
  },
});

export default EventTypeModal;
