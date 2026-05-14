// screens/SplashScreen.js
import {
  View,
  StyleSheet,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// Constants
import { palette } from "../constants/Colors";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  isLargeDevice,
  isTablet,
} from "../utils/responsive";

// Assets
import Logo from "../../assets/img/logo.svg";

const SplashScreen = () => {
  // Dinamik boyutlar için hooks
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Logo boyutunu cihaza göre hesapla
  const getLogoSize = () => {
    const baseWidth = 200;
    const baseHeight = 260;

    if (isSmallDevice) {
      return {
        width: moderateScale(baseWidth * 0.85),
        height: moderateScale(baseHeight * 0.85),
      };
    } else if (isTablet) {
      return {
        width: moderateScale(baseWidth * 1.3),
        height: moderateScale(baseHeight * 1.3),
      };
    } else if (isLargeDevice) {
      return {
        width: moderateScale(baseWidth * 1.1),
        height: moderateScale(baseHeight * 1.1),
      };
    }
    return {
      width: moderateScale(baseWidth),
      height: moderateScale(baseHeight),
    };
  };

  const logoSize = getLogoSize();

  return (
    <View style={styles.container}>
      {/* StatusBar - iOS ve Android uyumlu */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === "android"}
      />

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.contentContainer}>
          <Logo
            testID="splash_logo"
            accessibilityLabel="splash_logo"
            width={logoSize.width}
            height={logoSize.height}
            style={styles.logo}
          />
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  logo: {
    resizeMode: "contain",
  },
});

export default SplashScreen;
