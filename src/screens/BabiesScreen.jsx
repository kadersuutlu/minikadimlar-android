// screens/BabiesScreen.js
import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Image,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";
import BabyModal from "./BabyModal";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import Edit from "../../assets/icons/Edit.svg";
import Clouds from "../../assets/icons/Clouds.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";

const BabiesScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { user, babies, fetchBabies, updateBaby, addBaby } = useAuth();
  const [loading, setLoading] = useState(false);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);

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
    setSelectedBaby(baby);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedBaby(null);
  };

  const handleSaveBaby = async (babyData) => {
    try {
      console.log("Saving baby data:", babyData);

      let result;

      if (babyData.id && selectedBaby) {
        result = await updateBaby(babyData);
        console.log("Update result:", result);
      } else {
        result = await addBaby(babyData);
        console.log("Add result:", result);
      }

      if (result.success) {
        await fetchBabies();
        console.log("Baby saved successfully!");
      } else {
        console.error("Baby save failed:", result.error);
        alert(result.error || "Bebek kaydedilirken bir hata oluştu");
      }
    } catch (error) {
      console.error("Baby save error:", error);
      alert("Beklenmeyen bir hata oluştu");
    }
  };

  const handleAddBaby = () => {
    setSelectedBaby(null);
    setModalVisible(true);
  };

  const handleBackPress = () => navigation.goBack();

  const renderBabyItem = ({ item, index }) => (
    <View style={styles.babyItem}>
      <View style={styles.babyInfo}>
        {item.photo && item.photo !== "" ? (
          <Image source={{ uri: item.photo }} style={styles.babyPhoto} />
        ) : (
          <View style={styles.babyPhotoContainer}>
            <DefaultBabyProfil width={60} height={60} />
          </View>
        )}
        <View style={styles.babyDetails}>
          <Text style={styles.babyName}>{item.name}</Text>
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
        <Edit width={24} height={24} style={styles.editIcon} />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>Henüz bebek eklemediniz</Text>
      <Text style={styles.emptySubtitle}>
        İlk bebeğinizi eklemek için aşağıdaki butona tıklayın
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={[
          styles.gradientContainer,
          { height: moderateScale(220) + (Platform.OS === "ios" ? 44 : 24) },
        ]}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <View style={styles.cloudsContainer}>
          <Clouds
            width={width + scale(50)}
            height={verticalScale(350)}
            preserveAspectRatio="xMidYMid slice"
            style={styles.cloudsImage}
          />
        </View>

        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} style={styles.arrowLeftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>Bebeklerim</Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationIcon}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Bebekleriniz</Text>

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

      {/* BabyModal Popup */}
      <BabyModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onSave={handleSaveBaby}
        initialData={selectedBaby}
      />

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
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
    position: "relative",
    overflow: "hidden",
  },
  cloudsContainer: {
    position: "absolute",
    top: verticalScale(-100),
    left: scale(-20),
    width: "120%",
    height: verticalScale(320),
    zIndex: 1,
    opacity: 0.9,
  },
  cloudsImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: scale(16),
    zIndex: 2,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: scale(16),
    marginTop: moderateScale(5),
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: scale(16),
    paddingTop: moderateScale(24),
  },
  sectionTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: moderateScale(16),
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },

  // Baby Item
  babyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: palette.white,
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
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
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: palette.gray50 || "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(16),
  },
  babyPhoto: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    marginRight: moderateScale(16),
  },
  babyDetails: {
    flex: 1,
  },
  babyName: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginBottom: verticalScale(4),
  },
  ageContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  ageNumber: {
    ...TextStyles.h7SemiBold,
    color: palette.gray500,
  },
  ageUnit: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    textDecorationLine: "none",
  },
  editButton: {
    padding: moderateScale(0),
    marginTop: -36,
  },
  editIcon: {
    fill: palette.gray500,
  },
  separator: {
    height: moderateScale(12),
  },

  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: moderateScale(60),
  },
  emptyTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    textAlign: "center",
    paddingHorizontal: moderateScale(32),
  },

  // Bottom
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: scale(16),
    paddingVertical: moderateScale(16),
  },
  addButton: {
    width: "100%",
  },
  buttonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
});
