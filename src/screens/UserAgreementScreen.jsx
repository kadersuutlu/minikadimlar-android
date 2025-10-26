import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const UserAgreementScreen = () => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  const userAgreementContent = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum. Quisque sagittis urna interdum tincidunt hendrerit. Cras porta magna at augue tristique mollis. Maecenas fermentum nisi posuere mauris luctus cursus. Donec eu maximus orci, sit amet rutrum augue. Cras commodo nunc eu justo mattis, non pharetra enim iaculis. Donec viverra, ex ut sollicitudin accumsan, magna lectus eleifend ipsum, eget tempor turpis felis ut velit.

Donec consequat vulputate porta. Donec et velit in dolor facilisis aliquet sit amet ut dolor. Donec et accumsan arcu. Morbi id hendrerit lorem, eu elementum mi. Mauris eu tellus ex. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin molestie interdum viverra. Sed in faucibus nunc. Quisque vel turpis suscipit massa fermentum congue vel nec velit. Nunc pretium lacinia dui, non finibus sapien.

Proin sagittis risus mauris, vitae rhoncus diam venenatis ac. Donec at pellentesque nunc. Integer vulputate convallis ligula, ac vehicula magna aliquet id. Mauris vitae risus tellus. Maecenas egestas elit id nibh condimentum, a fermentum ipsum pulvinar. Nullam non dapibus sapien, vitae consectetur dolor. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Morbi molestie euismod justo, at interdum urna. Cras non feugiat ipsum.`;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
            <ArrowLeft width={24} height={24} style={styles.arrowleftIcon} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={[Typography.styles.h5Semibold, styles.title]}>
              Kullanıcı Sözleşmesi
            </Text>
          </View>
          <View>
            <Notification
              width={32}
              height={32}
              style={styles.notificationfillIcon}
            />
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.whiteContainer}>
          <Text style={styles.agreementText}>{userAgreementContent}</Text>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default UserAgreementScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },
  safeArea: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: verticalScale(40),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: moderateScale(12),
    paddingHorizontal: 16,
    paddingBottom: moderateScale(32),
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    color: "#3A3A3A",
    textAlign: "center",
  },
  arrowleftIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  notificationfillIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  whiteContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    paddingTop: 40,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  agreementText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#363F48",
    textAlign: "justify",
    lineHeight: moderateScale(22),
  },
});
