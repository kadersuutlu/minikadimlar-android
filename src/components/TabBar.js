// components/TabBar.js
import React from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// SVG Icons
import HomeFill from "../../assets/icons/HomeFill.svg";
import HomeEmpty from "../../assets/icons/HomeEmpty.svg";
import TabBabyFill from "../../assets/icons/TabBabyFill.svg";
import TabBabyEmpty from "../../assets/icons/TabBabyEmpty.svg";
import BooksavedFill from "../../assets/icons/BooksavedFill.svg";
import BookSavedEmpty from "../../assets/icons/BookSavedEmpty.svg";
import CalendarFill from "../../assets/icons/CalendarFill.svg";
import CalendarEmpty from "../../assets/icons/CalendarEmpty.svg";

const TabBar = ({ state, descriptors, navigation }) => {
  const tabData = [
    {
      key: "Home",
      label: "Ana Sayfa",
      iconFilled: HomeFill,
      iconEmpty: HomeEmpty,
    },
    {
      key: "Baby",
      label: "Bebeğim",
      iconFilled: TabBabyFill,
      iconEmpty: TabBabyEmpty,
    },
    {
      key: "Saved",
      label: "İçerikler",
      iconFilled: BooksavedFill,
      iconEmpty: BookSavedEmpty,
    },
    {
      key: "Calendar",
      label: "Takvim",
      iconFilled: CalendarFill,
      iconEmpty: CalendarEmpty,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const tab = tabData[index];

          // Tab data yoksa render etme
          if (!tab) return null;

          const IconComponent = isFocused ? tab.iconFilled : tab.iconEmpty;
          const { options } = descriptors[route.key] || {};

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options?.tabBarAccessibilityLabel}
              testID={options?.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              <View style={styles.iconContainer}>
                <IconComponent width={scale(28)} height={scale(28)} />
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: isFocused
                      ? palette.blue500 || "#6388F7"
                      : palette.gray500,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default TabBar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.white,
    borderTopWidth: 1,
    borderTopColor: palette.gray100 || "#E5E7EB",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: palette.white,
    paddingHorizontal: scale(8),
    paddingTop: verticalScale(8),
    paddingBottom: Platform.OS === "ios" ? 0 : verticalScale(8),
    height: verticalScale(70),
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(6),
  },
  iconContainer: {
    width: scale(28),
    height: scale(28),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(4),
  },
  label: {
    ...TextStyles.bodySmallRegular,
    textAlign: "center",
  },
});
