// src/components/BabySelectorBar.jsx
import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

const BabySelectorBar = ({
  babies = [],
  selectedBabyId,
  onSelectBaby,
  containerStyle,
  testIDPrefix = "baby_selector",
}) => {
  if (!babies || babies.length === 0) return null;

  // Tek bebek varsa: Bilgilendirici zarif rozet
  if (babies.length === 1) {
    const singleBaby = babies[0];
    return (
      <View style={[styles.singleContainer, containerStyle]}>
        <View style={styles.singleBabyBadge}>
          <Text style={styles.singleBabyText}>
            👶 {singleBaby.name || "Bebeğim"}
          </Text>
        </View>
      </View>
    );
  }

  // Birden fazla bebek varsa: Hızlı geçiş sağlayan Pill Menüsü
  return (
    <View style={[styles.multiContainer, containerStyle]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {babies.map((baby, idx) => {
          const isSelected =
            baby.id === selectedBabyId ||
            String(baby.id) === String(selectedBabyId);

          return (
            <TouchableOpacity
              key={baby.id || idx}
              testID={`${testIDPrefix}_tab_${baby.id}`}
              accessibilityLabel={`${testIDPrefix}_tab_${baby.id}`}
              style={[styles.pill, isSelected && styles.activePill]}
              onPress={() => onSelectBaby && onSelectBaby(baby.id)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.pillText,
                  isSelected && styles.activePillText,
                ]}
              >
                {isSelected ? "✓ " : "👶 "}
                {baby.name || `Bebek ${idx + 1}`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default BabySelectorBar;

const styles = StyleSheet.create({
  singleContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    marginVertical: verticalScale(6),
    alignItems: "flex-start",
  },
  singleBabyBadge: {
    backgroundColor: "rgba(103, 129, 245, 0.12)",
    borderColor: "rgba(103, 129, 245, 0.3)",
    borderWidth: 1,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(14),
  },
  singleBabyText: {
    fontSize: moderateScale(12),
    fontFamily: "Poppins-SemiBold",
    color: "#394396",
  },
  multiContainer: {
    marginVertical: verticalScale(8),
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: "stretch",
  },
  scrollView: {
    flexGrow: 0,
    flexShrink: 0,
  },
  scrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  pill: {
    backgroundColor: "#F0F4FC",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(16),
    borderWidth: 1.2,
    borderColor: "#E1E8F8",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1.5,
    elevation: 1,
  },
  activePill: {
    backgroundColor: "#6781F5",
    borderColor: "#54A2FE",
    shadowColor: "#6781F5",
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  pillText: {
    fontSize: moderateScale(13),
    fontFamily: "Poppins-Medium",
    color: "#4A5568",
  },
  activePillText: {
    fontFamily: "Poppins-SemiBold",
    color: palette.white || "#FFFFFF",
  },
});
