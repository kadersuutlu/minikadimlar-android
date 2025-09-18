import {
  View,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Logo from "../../assets/img/logo.svg";
// Ekran boyutlarını al
const { width, height } = Dimensions.get("window");

// Responsive helper fonksiyonları
const scale = (size) => (width / 375) * size; // iPhone X base width
const verticalScale = (size) => (height / 812) * size; // iPhone X base height
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Platform spesifik değerler
const getLogoSize = () => {
  const baseWidth = 200;
  const baseHeight = 260;

  // Farklı ekran boyutlarına göre logo boyutunu ayarla
  if (width < 375) {
    // Küçük ekranlar (iPhone SE, küçük Android'ler)
    return {
      width: moderateScale(baseWidth * 0.8),
      height: moderateScale(baseHeight * 0.8),
    };
  } else if (width > 414) {
    // Büyük ekranlar (iPhone Pro Max, büyük Android'ler)
    return {
      width: moderateScale(baseWidth * 1.1),
      height: moderateScale(baseHeight * 1.1),
    };
  } else {
    // Standart ekranlar
    return {
      width: moderateScale(baseWidth),
      height: moderateScale(baseHeight),
    };
  }
};

const SplashScreen = () => {
  const logoSize = getLogoSize();

  return (
    <SafeAreaView style={styles.container}>
      {/* Status Bar ayarları */}
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#ffffff" : "transparent"}
        barStyle="dark-content"
        translucent={Platform.OS === "android"}
      />

      <View style={styles.contentContainer}>
        <Logo
          width={logoSize.width}
          height={logoSize.height}
          style={styles.img}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: moderateScale(20),
    // Platform spesifik padding
    paddingTop: Platform.select({
      ios: verticalScale(0),
      android: verticalScale(StatusBar.currentHeight || 0),
    }),
  },
  img: {
    resizeMode: "contain",
    // Shadow efekti ekleyelim
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: moderateScale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(4),
    elevation: 3, // Android için
  },
});

export default SplashScreen;
