import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { Typography } from "../constants/Typography";

import SuccessTick from "../../assets/icons/SuccessTick.svg";
import SuccessStar1 from "../../assets/icons/SuccessStar1.svg";
import SuccessStar2 from "../../assets/icons/SuccessStar2.svg";
import SuccessStar3 from "../../assets/icons/SuccessStar3.svg";
import SuccessStar4 from "../../assets/icons/SuccessStar4.svg";

const { width } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (size * width) / 375;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const SuccessNotification = ({
  visible,
  message = "Bebeğinizin bilgileri başarı ile güncellendi",
  onHide,
  duration = 5000,
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(100));

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hideNotification();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideNotification = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 100,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onHide) {
        onHide();
      }
    });
  };

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.notification}
        onPress={hideNotification}
        activeOpacity={0.9}
      >
        {/* Dekoratif yıldızlar - sol tarafa odaklanmış */}
        <View style={styles.decorativeStars}>
          {/* Sol üst yıldız */}
          <View style={styles.starTopLeft}>
            <SuccessStar1 width={12} height={12} />
          </View>

          {/* Sol orta yıldız */}
          <View style={styles.starMiddleLeft}>
            <SuccessStar3 width={7} height={7} />
          </View>

          {/* Sol alt yıldız */}
          <View style={styles.starBottomLeft}>
            <SuccessStar2 width={8} height={8} />
          </View>

          {/* Sağ alt tek yıldız */}
          <View style={styles.starTopRight}>
            <SuccessStar4 width={10} height={10} />
          </View>
        </View>

        {/* Ana içerik */}
        <View style={styles.content}>
          {/* Başarı ikonu */}
          <View style={styles.iconContainer}>
            <SuccessTick width={32} height={32} />
          </View>

          {/* Mesaj - sola hizalı */}
          <Text style={styles.message}>
            {message.replace("başarı ile", "başarı ile\n")}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default SuccessNotification;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: verticalScale(30),
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 12000,
    elevation: 30,
    paddingHorizontal: moderateScale(16),
  },
  notification: {
    backgroundColor: "#4CAF50",
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(18),
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    position: "relative",
    overflow: "hidden",
    minWidth: moderateScale(360),
    minHeight: moderateScale(93),
  },
  decorativeStars: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  starTopLeft: {
    position: "absolute",
    top: moderateScale(12),
    left: moderateScale(12),
  },
  starMiddleLeft: {
    position: "absolute",
    top: moderateScale(72),
    left: moderateScale(48),
  },
  starBottomLeft: {
    position: "absolute",
    bottom: moderateScale(24),
    left: moderateScale(16),
  },
  starTopRight: {
    position: "absolute",
    top: moderateScale(20),
    left: moderateScale(48), // Sola kaydırdık
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start", // Sola hizalama
    zIndex: 1,
  },
  iconContainer: {
    marginRight: moderateScale(12),
  },
  message: {
    ...Typography.styles.bodyLargeMedium,
    color: "#FFFFFF",
    textAlign: "left", // Metin sola hizalı
    lineHeight: moderateScale(24),
    flex: 1,
    flexWrap: "wrap", // Bu satırı ekle
    minWidth: moderateScale(400), // Genişliği sınırla
  },
});
