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
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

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
  const {
    user,
    babies,
    fetchBabies,
    updateBaby,
    addBaby,
    getUnreadNotificationCount,
  } = useAuth();

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);

  useEffect(() => {
    console.log("📍 BabiesScreen - İlk yükleme fetchBabies");
    fetchBabies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      console.log("📍 BabiesScreen - Focus fetchBabies");
      fetchBabies();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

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
        </Text>,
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
        </Text>,
      );
    }
    elements.push(
      <Text key="days-num" style={styles.ageNumber}>
        {days}
      </Text>,
      <Text key="days-unit" style={styles.ageUnit}>
        {" "}
        Günlük
      </Text>,
    );

    return elements;
  };

  const handleEditBaby = (baby) => {
    console.log("✏️ Edit butonu tıklandı");
    console.log("📦 Gönderilen baby data:", JSON.stringify(baby, null, 2));

    setSelectedBaby(baby);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedBaby(null);
  };

  const handleSaveBaby = async (babyData) => {
    try {
      let result;
      if (babyData.id && selectedBaby) {
        result = await updateBaby(babyData);
      } else {
        result = await addBaby(babyData);
      }

      if (result.success) {
        await fetchBabies();
        handleCloseModal();
      } else {
        alert(result.error || "Bebek kaydedilirken bir hata oluştu");
      }
    } catch (error) {
      alert("Beklenmeyen bir hata oluştu");
    }
  };

  const handleAddBaby = () => {
    setSelectedBaby(null);
    setModalVisible(true);
  };

  const handleBackPress = () => navigation.goBack();

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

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
        testID={`my_babies_edit_icon_${index}`}
        accessibilityLabel={`my_babies_edit_icon_${index}`}
        style={styles.editButton}
        onPress={() => handleEditBaby(item)}
        activeOpacity={0.7}
      >
        <Edit width={28} height={28} style={styles.editIcon} />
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
      {/* Header with Gradient and Clouds */}
      <View style={styles.headerWrapper}>
        <LinearGradient
          colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
          style={styles.gradientContainer}
          start={{ x: 0.84, y: 0 }}
          end={{ x: 0.61, y: 1 }}
        >
          {/* Clouds inside gradient */}
          <View style={styles.cloudsContainer}>
            <Clouds
              width={width * 1.1}
              height={verticalScale(260)}
              preserveAspectRatio="xMidYMid slice"
            />
          </View>

          <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <View style={styles.header}>
              <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
                <ArrowLeft
                  width={28}
                  height={28}
                  style={styles.arrowLeftIcon}
                />
              </TouchableOpacity>
              <View>
                <Text
                  testID="my_babies_title"
                  accessibilityLabel="my_babies_title"
                  style={styles.title}
                >
                  Bebeklerim
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleNotificationPress}
                activeOpacity={0.7}
              >
                <View style={{ position: "relative" }}>
                  <Notification width={scale(32)} height={scale(32)} />
                  {getUnreadNotificationCount() > 0 && (
                    <LinearGradient
                      colors={palette.gradients.gradient1}
                      style={styles.notificationBadge}
                    />
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Bebekleriniz</Text>

        <FlatList
          data={babies}
          renderItem={renderBabyItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <CustomButton
          testID="my_babies_add_button"
          accessibilityLabel="my_babies_add_button"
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
  headerWrapper: {
    overflow: "visible",
    zIndex: 1,
  },
  gradientContainer: {
    width: "100%",
    height: moderateScale(200) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
    overflow: "visible",
  },
  cloudsContainer: {
    position: "absolute",
    bottom: -verticalScale(60),
    left: -HorizontalSpacing["2xl"],
    right: -HorizontalSpacing["2xl"],
    zIndex: 1,
  },
  safeArea: {
    paddingHorizontal: HorizontalSpacing.md,
    zIndex: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "android" ? VerticalSpacing.xl : 0,
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
    borderColor: palette.gray500,
    borderWidth: 1.5,
  },
  notificationIcon: {
    fill: palette.gray500,
  },
  content: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["6xl"],
  },
  sectionTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: VerticalSpacing.sm,
  },
  babyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: palette.white,
    padding: HorizontalSpacing.md,
    borderRadius: moderateScale(18),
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
    marginRight: HorizontalSpacing.md,
  },
  babyPhoto: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    marginRight: HorizontalSpacing.md,
  },
  babyDetails: {
    flex: 1,
  },
  babyName: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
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
    padding: 0,
    marginTop: -36,
  },
  editIcon: {
    fill: palette.gray500,
  },
  separator: {
    height: VerticalSpacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: VerticalSpacing["4xl"],
  },
  emptyTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
  },
  emptySubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    textAlign: "center",
    paddingHorizontal: HorizontalSpacing["2xl"],
  },
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
  },
  addButton: {
    width: "100%",
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
