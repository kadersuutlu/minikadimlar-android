import React from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
// SVG Icons - Sen ekleyeceksin
import HomeFill from "../../assets/icons/HomeFill.svg";
import HomeEmpty from "../../assets/icons/HomeEmpty.svg";
import TabBabyFill from "../../assets/icons/TabBabyFill.svg";
import TabBabyEmpty from "../../assets/icons/TabBabyEmpty.svg";
import BooksavedFill from "../../assets/icons/BooksavedFill.svg";
import BookSavedEmpty from "../../assets/icons/BookSavedEmpty.svg";
import CalendarFill from "../../assets/icons/CalendarFill.svg";
import CalendarEmpty from "../../assets/icons/CalendarEmpty.svg";
import { Typography } from "../constants/Typography";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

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
        {tabData.map((tab, index) => {
          const isFocused = state.index === index;
          const IconComponent = isFocused ? tab.iconFilled : tab.iconEmpty;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: state.routes[index].key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(state.routes[index].name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: state.routes[index].key,
            });
          };

          return (
            <TouchableOpacity
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={
                descriptors[state.routes[index].key]?.options
                  ?.tabBarAccessibilityLabel
              }
              testID={
                descriptors[state.routes[index].key]?.options?.tabBarTestID
              }
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              <View style={styles.iconContainer}>
                <IconComponent
                  width={28}
                  height={28}
                  style={[
                    styles.icon,
                    { tintColor: isFocused ? "#6366F1" : "#9CA3AF" },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  { color: isFocused ? "#6388F7" : "#363F48" },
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
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: moderateScale(8),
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
    width: moderateScale(24),
    height: moderateScale(24),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(4),
  },
  icon: {
    width: moderateScale(24),
    height: moderateScale(24),
  },
  label: {
    ...Typography.styles.bodySmallRegular,
    textAlign: "center",
  },
});

// TabBar'ı React Navigation ile kullanmak için navigator setup
export const TabNavigatorSetup = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Ana Sayfa",
        }}
      />
      <Tab.Screen
        name="Baby"
        component={BabyScreen}
        options={{
          tabBarLabel: "Bebeğim",
        }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{
          tabBarLabel: "İçerikler",
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarLabel: "Takvim",
        }}
      />
    </Tab.Navigator>
  );
};
