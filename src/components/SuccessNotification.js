// components/SuccessNotification.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Icons
import SuccessTick from "../../assets/icons/SuccessTick.svg";
import SuccessStar1 from "../../assets/icons/SuccessStar1.svg";
import SuccessStar2 from "../../assets/icons/SuccessStar2.svg";
import SuccessStar3 from "../../assets/icons/SuccessStar3.svg";
import SuccessStar4 from "../../assets/icons/SuccessStar4.svg";

const SuccessNotification = ({
  visible,
  message = "Bebeğinizin bilgileri başarı ile güncellendi",
  onHide,
  duration = 5000,
}) => {
  const { width } = useWindowDimensions();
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

  // Dynamic styles based on screen width
  const dynamicStyles = {
    container: {
      paddingHorizontal: scale(16),
      bottom: verticalScale(30),
    },
    notification: {
      minWidth: width - scale(32),
      maxWidth: width - scale(32),
    },
  };

  return (
    <Animated.View
      style={[
        styles.container,
        dynamicStyles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={[styles.notification, dynamicStyles.notification]}
        onPress={hideNotification}
        activeOpacity={0.9}
      >
        {/* Dekoratif yıldızlar */}
        <View style={styles.decorativeStars}>
          {/* Sol üst yıldız */}
          <View style={styles.starTopLeft}>
            <SuccessStar1 width={scale(12)} height={scale(12)} />
          </View>

          {/* Sol orta yıldız */}
          <View style={styles.starMiddleLeft}>
            <SuccessStar3 width={scale(7)} height={scale(7)} />
          </View>

          {/* Sol alt yıldız */}
          <View style={styles.starBottomLeft}>
            <SuccessStar2 width={scale(8)} height={scale(8)} />
          </View>

          {/* Sağ üst yıldız */}
          <View style={styles.starTopRight}>
            <SuccessStar4 width={scale(10)} height={scale(10)} />
          </View>
        </View>

        {/* Ana içerik */}
        <View style={styles.content}>
          {/* Başarı ikonu */}
          <View style={styles.iconContainer}>
            <SuccessTick width={scale(32)} height={scale(32)} />
          </View>

          {/* Mesaj */}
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
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 12000,
    elevation: 30,
  },
  notification: {
    backgroundColor: palette.success || "#4CAF50",
    borderRadius: moderateScale(16),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(18),
    marginBottom: verticalScale(8),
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
    minHeight: verticalScale(93),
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
    top: verticalScale(12),
    left: scale(12),
  },
  starMiddleLeft: {
    position: "absolute",
    top: verticalScale(72),
    left: scale(48),
  },
  starBottomLeft: {
    position: "absolute",
    bottom: verticalScale(24),
    left: scale(16),
  },
  starTopRight: {
    position: "absolute",
    top: verticalScale(20),
    left: scale(48),
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    zIndex: 1,
  },
  iconContainer: {
    marginRight: scale(12),
  },
  message: {
    ...TextStyles.bodyLargeMedium,
    color: palette.white,
    textAlign: "left",
    lineHeight: moderateScale(24),
    flex: 1,
    flexWrap: "wrap",
  },
});
