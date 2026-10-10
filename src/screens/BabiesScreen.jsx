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
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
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
import RedCross from "../../assets/icons/RedCross.svg";
import Warning from "../../assets/icons/Warning.svg";

const BabiesScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const {
    user,
    babies,
    activeBabyId,
    selectBaby,
    fetchBabies,
    updateBaby,
    addBaby,
    deleteBaby,
    getUnreadNotificationCount,
  } = useAuth();

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [babyToDelete, setBabyToDelete] = useState(null);
  // Test 80: silme isteği sürerken buton pasif + spinner gösterilir; aksi halde
  // modal donmuş gibi görünüyor ve hızlı çift dokunma ikinci bir silme isteği yollayabiliyordu
  // (ProfileScreen.handleConfirmDeleteAccount ile aynı desen).
  const [isDeletingBaby, setIsDeletingBaby] = useState(false);

  useEffect(() => {
    console.log("📍 BabiesScreen - İlk yükleme fetchBabies");
    fetchBabies().then((res) => {
      if (res?.success && Array.isArray(res.babies) && res.babies.length === 0) {
        navigation.reset({
          index: 0,
          routes: [{ name: "AddYourFirstBaby" }],
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      console.log("📍 BabiesScreen - Focus fetchBabies");
      fetchBabies().then((res) => {
        if (res?.success && Array.isArray(res.babies) && res.babies.length === 0) {
          navigation.reset({
            index: 0,
            routes: [{ name: "AddYourFirstBaby" }],
          });
        }
      });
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
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleAddBaby = () => {
    if (!babies || babies.length === 0) {
      navigation.navigate("AddYourFirstBaby");
    } else {
      setSelectedBaby(null);
      setModalVisible(true);
    }
  };

  const handleBackPress = () => navigation.goBack();

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  const handleConfirmDelete = async () => {
    if (!babyToDelete || isDeletingBaby) return;
    setIsDeletingBaby(true);
    try {
      const babyId = babyToDelete.id;
      const result = await deleteBaby(babyId);
      if (result.success) {
        setDeleteModalVisible(false);
        setBabyToDelete(null);
        const fetchRes = await fetchBabies();
        const currentList =
          fetchRes?.babies ?? babies.filter((b) => b.id !== babyId);
        if (!currentList || currentList.length === 0) {
          console.log(
            "👶 Tüm bebekler silindi, AddYourFirstBaby ekranına yönlendiriliyor...",
          );
          navigation.reset({
            index: 0,
            routes: [{ name: "AddYourFirstBaby" }],
          });
        }
      } else {
        setDeleteModalVisible(false);
        setBabyToDelete(null);
        Alert.alert(
          "Hata",
          result.error || "Bebek silinirken bir hata oluştu.",
        );
      }
    } finally {
      setIsDeletingBaby(false);
    }
  };

  const renderRightActions = (item) => {
    return (
      <View style={styles.deleteActionContainer}>
        <TouchableOpacity
          onPress={() => {
            setBabyToDelete(item);
            setDeleteModalVisible(true);
          }}
          activeOpacity={0.7}
        >
          <RedCross width={scale(46)} height={verticalScale(64)} />
        </TouchableOpacity>
      </View>
    );
  };

  const renderBabyItem = ({ item, index }) => {
    const isSelected = activeBabyId
      ? item.id === activeBabyId || String(item.id) === String(activeBabyId)
      : index === 0;

    return (
      <Swipeable
        renderRightActions={() => renderRightActions(item)}
        rightThreshold={40}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => selectBaby(item.id)}
          style={[styles.babyItem, isSelected && styles.activeBabyItem]}
        >
          <View style={styles.babyInfo}>
            {item.photo && item.photo !== "" ? (
              <Image source={{ uri: item.photo }} style={styles.babyPhoto} />
            ) : (
              <View style={styles.babyPhotoContainer}>
                <DefaultBabyProfil width={60} height={60} />
              </View>
            )}
            <View style={styles.babyDetails}>
              <View style={styles.babyHeaderRow}>
                <Text style={styles.babyName}>{item.name}</Text>
                {isSelected ? (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>✓ Aktif</Text>
                  </View>
                ) : (
                  <View style={styles.selectBadge}>
                    <Text style={styles.selectBadgeText}>Seç</Text>
                  </View>
                )}
              </View>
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
        </TouchableOpacity>
      </Swipeable>
    );
  };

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
        <View style={styles.sectionHeaderContainer}>
          <Text style={styles.sectionTitle}>Bebekleriniz</Text>
          <Text style={styles.sectionSubtitle}>
            Uygulamada kullanmak istediğiniz bebeğe dokunarak aktif profil yapabilirsiniz.
          </Text>
        </View>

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

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalContent}>
            <View style={styles.warningIconContainer}>
              <Warning width={scale(44)} height={scale(44)} />
            </View>
            <Text style={styles.deleteModalTitle}>Silmek istediğine emin misin?</Text>
            <Text style={styles.deleteModalSubtitle}>Bu işlem geri alınmaz!</Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                style={styles.deleteButtonOutlined}
                onPress={handleConfirmDelete}
                activeOpacity={0.7}
                disabled={isDeletingBaby}
              >
                {isDeletingBaby ? (
                  <ActivityIndicator color="rgb(87, 158, 252)" size="small" />
                ) : (
                  <Text style={styles.deleteButtonOutlinedText}>Sil</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButtonFilled}
                onPress={() => setDeleteModalVisible(false)}
                activeOpacity={0.7}
                disabled={isDeletingBaby}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cancelButtonGradient}
                >
                  <Text style={styles.cancelButtonFilledText}>Vazgeç</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  },
  notificationIcon: {
    fill: palette.gray500,
  },
  content: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["6xl"],
  },
  sectionHeaderContainer: {
    marginBottom: VerticalSpacing.sm,
  },
  sectionSubtitle: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400 || "#8E8E93",
    marginTop: verticalScale(2),
  },
  sectionTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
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
    borderWidth: 1.5,
    borderColor: "transparent",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activeBabyItem: {
    borderColor: "#6781F5",
    backgroundColor: "#F7F9FF",
    shadowColor: "#6781F5",
    shadowOpacity: 0.15,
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
  babyHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: HorizontalSpacing.sm,
    marginBottom: VerticalSpacing["2xs"],
  },
  activeBadge: {
    backgroundColor: "#EBF3FE",
    borderColor: "#54A2FE",
    borderWidth: 1,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(12),
  },
  activeBadgeText: {
    fontSize: moderateScale(11),
    fontFamily: "Poppins-SemiBold",
    color: "#2B6BE5",
  },
  selectBadge: {
    backgroundColor: "#F2F3F7",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(12),
  },
  selectBadgeText: {
    fontSize: moderateScale(11),
    fontFamily: "Poppins-Medium",
    color: palette.gray400 || "#8E8E93",
  },
  babyName: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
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
  deleteActionContainer: {
    justifyContent: "center",
    alignItems: "center",
    width: scale(60),
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "90%",
    alignItems: "center",
  },
  warningIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  deleteModalTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  deleteModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
  },
  deleteModalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: scale(12),
  },
  deleteButtonOutlined: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgb(87, 158, 252)",
    borderRadius: scale(12),
    height: verticalScale(44),
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonOutlinedText: {
    ...TextStyles.bodyMediumMedium,
    color: "rgb(87, 158, 252)",
  },
  cancelButtonFilled: {
    flex: 1,
    height: verticalScale(44),
  },
  cancelButtonGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonFilledText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
});
