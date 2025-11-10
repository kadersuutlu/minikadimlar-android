import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import EditIcon from "../../assets/icons/Edit.svg";
import { Typography } from "../constants/Typography";

const { width: screenWidth } = Dimensions.get("window");

const MyBabyFirstMomentDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { record } = route.params;

  const handleBackPress = () => navigation.goBack();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <ArrowLeft width={24} height={24} />
            </TouchableOpacity>
            <Text style={[Typography.styles.h5Semibold, styles.title]}>
              İlklerin Takibi
            </Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.whiteContainer}>
            {record.photo && (
              <Image source={{ uri: record.photo }} style={styles.mainImage} />
            )}

            <Text style={styles.momentTitle}>{record.title}</Text>
            <Text style={styles.momentNotes}>{record.notes}</Text>

            <TouchableOpacity style={styles.editButton}>
              <EditIcon width={24} height={24} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default MyBabyFirstMomentDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    alignItems: "flex-start",
  },
  title: {
    color: "#363F48",
    flex: 1,
    textAlign: "center",
  },
  notificationButton: {
    width: 40,
    alignItems: "flex-end",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  whiteContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: "relative",
  },
  mainImage: {
    width: "100%",
    height: 250,
    borderRadius: 12,
    marginBottom: 24,
  },
  momentTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    marginBottom: 12,
    fontStyle: "italic",
  },
  momentNotes: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
    marginBottom: 60, // Edit butonu için boşluk
  },
  editButton: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
