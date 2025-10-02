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
import { useAuth } from "../context/AuthContext";
import Edit from "../../assets/icons/Edit.svg";
import BabyModal from "./BabyModal";

import Clouds from "../../assets/icons/Clouds.svg";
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
  const { user, babies, fetchBabies, updateBaby, addBaby } = useAuth();
  const [loading, setLoading] = useState(false);

  // Modal state'leri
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

  // Edit butonu için popup modal açma
  const handleEditBaby = (baby) => {
    setSelectedBaby(baby);
    setModalVisible(true);
  };

  // Modal'ı kapatma
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedBaby(null);
  };

  // Bebek bilgilerini kaydetme - BabyModal kendi notification'ını yönetecek
  const handleSaveBaby = async (babyData) => {
    try {
      console.log("Saving baby data:", babyData);

      let result;

      if (babyData.id && selectedBaby) {
        // Güncelleme işlemi
        result = await updateBaby(babyData);
        console.log("Update result:", result);
      } else {
        // Yeni bebek ekleme
        result = await addBaby(babyData);
        console.log("Add result:", result);
      }

      if (result.success) {
        // İşlem başarılı olduğunda babies'i yenile
        await fetchBabies();
        console.log("Baby saved successfully!");

        // BabyModal kendi notification'ını gösterecek ve modal'ı kapatacak
        // Bu fonksiyon sadece veri kaydetme işlemini yapıyor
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
        <Edit width={24} height={24} style={styles.editIcon} />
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
        <View style={styles.cloudsContainer}>
          <Clouds
            width={screenWidth + scale(50)}
            height={verticalScale(350)}
            preserveAspectRatio="xMidYMid slice"
            style={styles.cloudsImage}
          />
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
                width={32}
                height={32}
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
    backgroundColor: "#FAFAFA",
  },

  gradientContainer: {
    width: screenWidth,
    height: moderateScale(140) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    position: "relative",
    overflow: "hidden",
  },
  // Responsive bulut stilleri - her ekran boyutuna uyum sağlar
  cloudsContainer: {
    position: "absolute",
    top: verticalScale(-150), // Responsive top position
    left: scale(-15), // Responsive left position
    width: screenWidth + scale(50), // Ekran genişliğinden biraz daha geniş
    height: verticalScale(400), // Responsive height
    zIndex: 1,
    overflow: "hidden",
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
    paddingHorizontal: moderateScale(16),
    zIndex: 2,
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-60),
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
    paddingHorizontal: moderateScale(16),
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
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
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
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: "#F0F0F0",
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
    color: "#595858",
    marginBottom: verticalScale(4),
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
    padding: moderateScale(0),
    marginTop: -36,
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
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    color: "#5E656D",
    textAlign: "center",
    paddingHorizontal: moderateScale(32),
  },
  bottomContainer: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: moderateScale(16),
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
