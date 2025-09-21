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
import Babies1 from "../../assets/icons/Babies1.svg";
import Babies2 from "../../assets/icons/Babies2.svg";
import Cloud1 from "../../assets/icons/Vector.svg";
import Cloud2 from "../../assets/icons/Vector-1.svg";
import Cloud3 from "../../assets/icons/Vector-2.svg";
import Cloud4 from "../../assets/icons/Vector-3.svg";
import Cloud5 from "../../assets/icons/Vector-4.svg";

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

    if (years > 0) {
      return `${years} Yıl ${months} Ay ${days} Günlük`;
    } else if (months > 0) {
      return `${months} Ay ${days} Günlük`;
    } else {
      return `${days} Günlük`;
    }
  };

  const handleEditBaby = (baby) => {
    navigation.navigate("EditBaby", { baby });
  };

  const handleAddBaby = () => {
    navigation.navigate("AddBaby");
  };

  const handleBackPress = () => navigation.goBack();

  const renderBabyItem = ({ item, index }) => (
    <View style={styles.babyItem}>
      <View style={styles.babyInfo}>
        <Image
          source={{ uri: item.photo || "https://via.placeholder.com/60" }}
          style={styles.babyPhoto}
        />
        <View style={styles.babyDetails}>
          <Text style={[Typography.styles.h6Medium, styles.babyName]}>
            {item.name}
          </Text>
          <Text style={[Typography.styles.bodyMediumRegular, styles.babyAge]}>
            {calculateAge(item.birthDate)}
          </Text>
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
        {/* Bulut SVG'leri - Arka planda dekoratif */}
        <View style={styles.cloudsContainer}>
          <Cloud1
            width={moderateScale(80)}
            height={moderateScale(50)}
            style={styles.cloud1}
            stroke="red"
            fill="none"
          />
          <Cloud2
            width={moderateScale(60)}
            height={moderateScale(40)}
            style={styles.cloud2}
            fill="green"
          />
          <Cloud3
            width={moderateScale(70)}
            height={moderateScale(45)}
            style={styles.cloud3}
            fill="yellow"
          />
          <Cloud4
            width={moderateScale(55)}
            height={moderateScale(35)}
            style={styles.cloud4}
            fill="blue"
          />
          <Cloud5
            width={moderateScale(65)}
            height={moderateScale(42)}
            style={styles.cloud5}
            fill="purple"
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
  // Bulut stilleri
  cloudsContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1, // arkada kaybolmasın diye artırıldı
  },
  cloud1: {
    position: "absolute",
    top: moderateScale(10),
    right: moderateScale(20),
    opacity: 1,
    transform: [{ rotate: "15deg" }],
  },
  cloud2: {
    position: "absolute",
    top: moderateScale(35),
    left: moderateScale(15),
    opacity: 1,
    transform: [{ rotate: "-10deg" }],
  },
  cloud3: {
    position: "absolute",
    top: moderateScale(5),
    left: moderateScale(100),
    opacity: 1,
    transform: [{ rotate: "25deg" }],
  },
  cloud4: {
    position: "absolute",
    top: moderateScale(50),
    right: moderateScale(80),
    opacity: 1,
    transform: [{ rotate: "-20deg" }],
  },
  cloud5: {
    position: "absolute",
    top: moderateScale(25),
    left: moderateScale(200),
    opacity: 1,
    transform: [{ rotate: "8deg" }],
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
    color: "#2B323A",
    marginBottom: 4,
  },
  babyAge: {
    color: "#5E656D",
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
