import {
  View,
  Text,
  StyleSheet,
  Platform,
  Dimensions,
  StatusBar,
  PixelRatio,
} from "react-native";
import {
  SCREEN,
  hasNotch,
  hasDynamicIsland,
  isIOS,
  isAndroid,
  getDeviceSpecificStyles,
} from "../utils/responsive";

const DeviceTestHelper = () => {
  if (!__DEV__) return null;

  const { width, height } = Dimensions.get("window");
  const deviceStyles = getDeviceSpecificStyles();

  // Cihaz modeli tahmini
  const getDeviceModel = () => {
    if (isAndroid) {
      if (width >= 411 && width <= 413) return "Pixel 7/7 Pro";
      if (width >= 392 && width <= 394) return "Pixel 4a";
      return "Android Device";
    }
    if (width >= 430) return "iPhone Pro Max";
    if (width >= 393 && hasDynamicIsland()) return "iPhone 15/14 Pro";
    if (width >= 390) return "iPhone 14/13";
    return "iOS Device";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📱 Device Info</Text>
      <Text style={styles.model}>{getDeviceModel()}</Text>
      <Text style={styles.text}>
        {width} x {height} dp
      </Text>
      <Text style={styles.text}>Density: {PixelRatio.get().toFixed(1)}x</Text>
      <Text style={styles.text}>
        {Platform.OS === "ios" ? "🍎 iOS" : "🤖 Android"} {Platform.Version}
      </Text>
      <Text style={styles.text}>
        Size: {SCREEN.isSmall ? "Small" : SCREEN.isLarge ? "Large" : "Medium"}
      </Text>
      <Text style={styles.text}>
        Notch: {hasNotch() ? "✓" : "✗"}
        {isIOS && hasDynamicIsland() && " (Dynamic Island)"}
      </Text>
      {isAndroid && (
        <Text style={styles.text}>StatusBar: {StatusBar.currentHeight}px</Text>
      )}
      <Text style={styles.text}>Padding: {deviceStyles.contentPadding}px</Text>
      <View style={styles.divider} />
      <Text style={styles.subtitle}>Safe Area:</Text>
      <Text style={styles.text}>Top: {SCREEN.safeArea.top}px</Text>
      <Text style={styles.text}>Bottom: {SCREEN.safeArea.bottom}px</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.9)",
    padding: 12,
    borderRadius: 10,
    zIndex: 9999,
    minWidth: 160,
    borderWidth: 1,
    borderColor: "rgba(76, 175, 80, 0.3)",
  },
  title: {
    color: "#4CAF50",
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 4,
  },
  model: {
    color: "#FFD700",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },
  subtitle: {
    color: "#4CAF50",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
    marginBottom: 2,
  },
  text: {
    color: "white",
    fontSize: 10,
    marginVertical: 1,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginVertical: 4,
  },
});

export default DeviceTestHelper;
