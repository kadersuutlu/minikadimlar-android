import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Notification from "../../assets/icons/Notification.svg";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../contex/AuthContext";
import Edit from "../../assets/icons/Edit.svg";

import Cloud1 from "../../assets/icons/Vector.svg";
import Cloud2 from "../../assets/icons/Vector-1.svg";
import Cloud3 from "../../assets/icons/Vector-2.svg";
import Cloud4 from "../../assets/icons/Vector-3.svg";
import Cloud5 from "../../assets/icons/Vector-4.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";
import { useFocusEffect } from "@react-navigation/native";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const BabiesScreen = () => {
  const navigation = useNavigation();
  const { user, babies, fetchBabies } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBabies();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadBabies();
    }, [])
  );

  const loadBabies = async () => {
    setLoading(true);
    try {
      await fetchBabies();
    } catch (error) {
      console.error("Load babies error:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate) => {
    const birth = new Date(birthDate);
    const now = new Date();

    const diffTime = Math.abs(now - birth);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = diffDays % 30;

    return { years, months, days };
  };

  const renderAge = (ageData) => {
    const { years, months, days } = ageData;
    const elements = [];

    if (years > 0) {
      elements.push(
        <Text key="years-num" style={styles.ageNumber}>
          {years}
        </Text>,
        <Text key="years-unit" style={styles.ageUnit}>
          {" "}
          Yıl{" "}
        </Text>
      );
    }

    if (years > 0 || months > 0) {
      elements.push(
        <Text key="months-num" style={styles.ageNumber}>
          {months}
        </Text>,
        <Text key="months-unit" style={styles.ageUnit}>
          {" "}
          Ay{" "}
        </Text>
      );
    }

    elements.push(
      <Text key="days-num" style={styles.ageNumber}>
        {days}
      </Text>,
      <Text key="days-unit" style={styles.ageUnit}>
        {" "}
        Günlük
      </Text>
    );

    return elements;
  };

  const handleEditBaby = (baby) => {
    navigation.navigate("EditBaby", { baby });
  };

  const handleAddBaby = () => {
    navigation.navigate("AddBaby");
  };

  const handleBackPress = () => navigation.goBack();

  // renderBabyItem'da değişiklik
  const renderBabyItem = ({ item, index }) => (
    <View style={styles.babyItem}>
      <View style={styles.babyInfo}>
        {/* ✅ Fotoğraf kontrolü */}
        {item.photo && item.photo !== "" ? (
          <Image source={{ uri: item.photo }} style={styles.babyPhoto} />
        ) : (
          <View style={styles.babyPhotoContainer}>
            <DefaultBabyProfil width={60} height={60} />
          </View>
        )}
        <View style={styles.babyDetails}>
          <Text style={[Typography.styles.h6SemiBold, styles.babyName]}>
            {item.name}
          </Text>
          <View style={styles.ageContainer}>
            {renderAge(calculateAge(item.birthDate))}
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => handleEditBaby(item)}
        activeOpacity={0.7}
      >
        <Edit width={20} height={20} style={styles.editIcon} />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={[Typography.styles.h6Medium, styles.emptyTitle]}>
        Henüz bebek eklemediniz
      </Text>
      <Text style={[Typography.styles.bodyMediumRegular, styles.emptySubtitle]}>
        İlk bebeğinizi eklemek için aşağıdaki butona tıklayın
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        {/* Bulut SVG'leri - Resimdeki konumlara göre düzenlendi */}
        <View style={styles.cloudsContainer}>
          <Cloud1 width={220} height={140} style={styles.cloud1} />
          <Cloud2 width={220} height={140} style={styles.cloud2} />
          <Cloud3 width={220} height={140} style={styles.cloud3} />
          <Cloud4 width={220} height={140} style={styles.cloud4} />
          <Cloud5 width={220} height={140} style={styles.cloud5} />
        </View>

        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} style={styles.arrowleftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={[Typography.styles.h5Semibold, styles.title]}>
                Bebeklerim
              </Text>
            </View>
            <View>
              <Notification
                width={24}
                height={24}
                style={styles.notificationfillIcon}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={[Typography.styles.h6Medium, styles.sectionTitle]}>
          Bebekleriniz
        </Text>

        <FlatList
          data={babies}
          renderItem={renderBabyItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          refreshing={loading}
          onRefresh={loadBabies}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <CustomButton
          title="Bebek Ekle"
          variant="active"
          onPress={handleAddBaby}
          style={styles.addButton}
          textStyle={styles.buttonText}
        />
      </SafeAreaView>

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default BabiesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    height: moderateScale(150) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    position: "relative",
    overflow: "hidden",
  },
  // Bulut stilleri - Resimdeki konumlara göre güncellendi (5 bulut)
  cloudsContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
  cloud1: {
    position: "absolute",
    top: moderateScale(-20),
    left: moderateScale(-80),
    opacity: 0.7,
  },
  cloud2: {
    position: "absolute",
    top: moderateScale(-5),
    left: moderateScale(40),
    opacity: 0.8,
  },
  cloud3: {
    position: "absolute",
    top: moderateScale(-15),
    left: moderateScale(140),
    opacity: 0.9,
  },
  cloud4: {
    position: "absolute",
    top: moderateScale(-25),
    right: moderateScale(-30),
    opacity: 0.6,
  },
  cloud5: {
    position: "absolute",
    top: moderateScale(-10),
    right: moderateScale(70),
    opacity: 0.75,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    zIndex: 2,
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-24),
  },
  title: {
    color: "#3A3A3A",
  },
  arrowleftIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  notificationfillIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: moderateScale(24),
  },
  sectionTitle: {
    color: "#464646",
    marginBottom: moderateScale(16),
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },
  babyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  babyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  babyPhotoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  babyPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  babyDetails: {
    flex: 1,
  },
  babyName: {
    color: "#595858",
    marginBottom: 4,
  },
  babyAge: {
    color: "#5E656D",
  },
  ageContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  ageNumber: {
    ...Typography.styles.h7SemiBold,
    color: "#606060",
  },
  ageUnit: {
    color: "#606060",
    ...Typography.styles.bodyMedium,
    textDecorationLine: "none",
  },
  editButton: {
    padding: 8,
  },
  editIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  separator: {
    height: moderateScale(12),
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: moderateScale(60),
  },
  emptyTitle: {
    color: "#464646",
    marginBottom: 8,
  },
  emptySubtitle: {
    color: "#5E656D",
    textAlign: "center",
    paddingHorizontal: 32,
  },
  bottomContainer: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: 16,
    paddingVertical: moderateScale(16),
  },
  addButton: {
    width: "100%",
  },
  buttonText: {
    ...Typography.styles.h5Medium,
    color: "white",
    textAlign: "center",
  },
});
