// screens/UserAgreementScreen.js
// FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendirme eklendi

import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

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

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";

const UserAgreementScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();

  const handleBackPress = () => {
    navigation.goBack();
  };

  // FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendir
  // getParent() ile modal/nested stack'ten root stack'e çıkıp navigate et
  const handleNotificationPress = () => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate("Notifications");
    } else {
      navigation.navigate("Notifications");
    }
  };

  const userAgreementContent = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut facilisis libero ipsum, et bibendum elit egestas ac. Nam porttitor justo et lorem consequat pellentesque. Quisque laoreet vel est id vulputate. Aenean diam arcu, venenatis eu odio a, consequat convallis ligula. Donec feugiat ligula non mi suscipit suscipit. Nulla vel erat quis magna congue efficitur non at arcu. Suspendisse tristique diam vel mi pretium, eu tempor leo vestibulum. Quisque sagittis urna interdum tincidunt hendrerit. Cras porta magna at augue tristique mollis. Maecenas fermentum nisi posuere mauris luctus cursus. Donec eu maximus orci, sit amet rutrum augue. Cras commodo nunc eu justo mattis, non pharetra enim iaculis. Donec viverra, ex ut sollicitudin accumsan, magna lectus eleifend ipsum, eget tempor turpis felis ut velit.

Donec consequat vulputate porta. Donec et velit in dolor facilisis aliquet sit amet ut dolor. Donec et accumsan arcu. Morbi id hendrerit lorem, eu elementum mi. Mauris eu tellus ex. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin molestie interdum viverra. Sed in faucibus nunc. Quisque vel turpis suscipit massa fermentum congue vel nec velit. Nunc pretium lacinia dui, non finibus sapien.

Proin sagittis risus mauris, vitae rhoncus diam venenatis ac. Donec at pellentesque nunc. Integer vulputate convallis ligula, ac vehicula magna aliquet id. Mauris vitae risus tellus. Maecenas egestas elit id nibh condimentum, a fermentum ipsum pulvinar. Nullam non dapibus sapien, vitae consectetur dolor. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Morbi molestie euismod justo, at interdum urna. Cras non feugiat ipsum.`;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
            <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text
              testID="user_agreement_title"
              accessibilityLabel="user_agreement_title"
              style={styles.title}
            >
              Kullanıcı Sözleşmesi
            </Text>
          </View>
          {/* FIX: TouchableOpacity ile sarıldı, onPress eklendi */}
          <TouchableOpacity
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <Notification
              width={36}
              height={36}
              style={styles.notificationIcon}
            />
          </TouchableOpacity>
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
    backgroundColor: palette.background50 || "#F7F7F7",
  },
  safeArea: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing.md,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  arrowLeftIcon: {
    fill: palette.gray500,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Content
  whiteContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    padding: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["3xl"],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  agreementText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    textAlign: "justify",
    lineHeight: moderateScale(22),
  },
});
