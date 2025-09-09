import React from "react";
import { View, StyleSheet, Text, Image } from "react-native";
import Logo from "../../assets/img/Vector.png";
const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <Image source={Logo} style={styles.img} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  img: {
    width: 200,
    height: 260,
    resizeMode: "contain",
  },
});

export default SplashScreen;
