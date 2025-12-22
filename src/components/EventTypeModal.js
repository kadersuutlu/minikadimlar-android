// components/EventTypeModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

const EventTypeModal = ({ visible, onClose, onSelectType }) => {
  const { width } = useWindowDimensions();

  const handleSelect = (type) => {
    onSelectType(type);
  };

  const handleModalShow = () => {
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("rgba(0,0,0,0.5)", true);
    }
  };

  const handleModalHide = () => {
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("transparent", true);
    }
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
      onModalShow={handleModalShow}
      onModalHide={handleModalHide}
    >
      <View
        style={[
          styles.modalContainer,
          { width: width - HorizontalSpacing["2xl"] },
        ]}
      >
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
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    alignItems: "center",
    margin: 0,
    marginBottom: VerticalSpacing["3xl"],
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    overflow: "hidden",
    paddingVertical: VerticalSpacing.xs,
  },
  optionButton: {
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.lg,
    alignItems: "center",
  },
  optionText: {
    ...TextStyles.bodyLargeMedium,
    fontSize: moderateScale(18),
    lineHeight: moderateScale(28),
    color: palette.gray500,
  },
  divider: {
    height: 1,
    backgroundColor: palette.gray100 || "#E5E7EB",
    marginHorizontal: HorizontalSpacing.lg,
  },
});

export default EventTypeModal;
