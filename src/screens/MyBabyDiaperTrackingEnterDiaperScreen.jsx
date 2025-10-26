import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  ScrollView,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Modal from "react-native-modal";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import Diaper from "../../assets/icons/Diaper.svg";
import DiaperBackground from "../../assets/icons/DiaperBackground.svg";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import { moderateScale } from "react-native-size-matters";
import { useAuth } from "../context/AuthContext";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const ITEM_HEIGHT = moderateScale(40);
const VISIBLE_ITEMS = 3;

const MyBabyDiaperTrackingEnterDiaperScreen = () => {
  const navigation = useNavigation();
  const { addDiaperRecord, getTodayDiaperRecords } = useAuth();

  const [bottleTime, setBottleTime] = useState(null);
  const [isBottleTimeModalVisible, setBottleTimeModalVisible] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLeftActive, setIsLeftActive] = useState(false);
  const [isRightActive, setIsRightActive] = useState(false);

  // Picker temp values
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  const todayRecords = getTodayDiaperRecords();

  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey((prev) => prev + 1);
    }, [])
  );

  const handleBottleEntry = async () => {
    if (!bottleTime) return;
    await addDiaperRecord({
      type: "diaper",
      time: bottleTime.toISOString(),
    });

    setBottleTime(null);
    setRefreshKey((prev) => prev + 1);
  };

  const handleBackPress = () => navigation.goBack();

  const months = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ];

  const getDaysInMonth = (month) => {
    const year = new Date().getFullYear();
    return new Date(year, month + 1, 0).getDate();
  };

  const generateArray = (start, end) => {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const getDayMonthCombinations = () => {
    const combinations = [];
    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      const daysInMonth = getDaysInMonth(monthIndex);
      for (let day = 1; day <= daysInMonth; day++) {
        combinations.push({
          day,
          month: monthIndex,
          label: `${day.toString().padStart(2, "0")} ${months[
            monthIndex
          ].substring(0, 3)}`,
        });
      }
    }
    return combinations;
  };

  const dayMonthCombinations = getDayMonthCombinations();
  const hours = generateArray(0, 23);
  const minutes = generateArray(0, 59);

  const PickerColumn = ({ data, selectedValue, onValueChange, format }) => {
    const scrollViewRef = useRef(null);

    useEffect(() => {
      const index = data.findIndex((item) => {
        if (typeof item === "object") {
          return (
            item.day === selectedValue.day && item.month === selectedValue.month
          );
        }
        return item === selectedValue;
      });
      if (index !== -1 && scrollViewRef.current) {
        scrollViewRef.current.scrollTo({
          y: index * ITEM_HEIGHT,
          animated: false,
        });
      }
    }, []);

    const handleScroll = (event) => {
      const yOffset = event.nativeEvent.contentOffset.y;
      const index = Math.round(yOffset / ITEM_HEIGHT);
      if (data[index] !== undefined) {
        const currentValue =
          typeof data[index] === "object" ? data[index] : data[index];
        const isEqual =
          typeof selectedValue === "object"
            ? selectedValue.day === currentValue.day &&
              selectedValue.month === currentValue.month
            : selectedValue === currentValue;

        if (!isEqual) {
          onValueChange(currentValue);
        }
      }
    };

    return (
      <View style={styles.pickerColumn}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={handleScroll}
          contentContainerStyle={{
            paddingVertical: ITEM_HEIGHT * 1,
          }}
        >
          {data.map((item, index) => {
            const isSelected =
              typeof item === "object"
                ? item.day === selectedValue.day &&
                  item.month === selectedValue.month
                : item === selectedValue;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pickerItem,
                  isSelected && styles.pickerItemSelected,
                ]}
                onPress={() => {
                  onValueChange(item);
                  scrollViewRef.current?.scrollTo({
                    y: index * ITEM_HEIGHT,
                    animated: true,
                  });
                }}
              >
                <Text
                  style={[
                    styles.pickerText,
                    isSelected && styles.pickerTextSelected,
                  ]}
                >
                  {format
                    ? format(item)
                    : typeof item === "object"
                    ? item.label
                    : item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const DateTimePicker = ({ visible, onConfirm, onCancel, title }) => {
    const currentDayMonth = { day: tempDay, month: tempMonth };

    return (
      <Modal
        isVisible={visible}
        statusBarTranslucent
        onBackdropPress={onCancel}
        onBackButtonPress={onCancel}
        style={styles.modal}
        backdropOpacity={0.56}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        useNativeDriver
        hideModalContentWhileAnimating
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>

          <View style={styles.pickerContainer}>
            <View style={styles.pickerSelector} />
            <View style={styles.pickersRow}>
              <View style={styles.dayMonthColumn}>
                <PickerColumn
                  data={dayMonthCombinations}
                  selectedValue={currentDayMonth}
                  onValueChange={(val) => {
                    setTempDay(val.day);
                    setTempMonth(val.month);
                  }}
                />
              </View>
              <View style={styles.timeColumn}>
                <PickerColumn
                  data={hours}
                  selectedValue={tempHour}
                  onValueChange={setTempHour}
                  format={(val) => val.toString().padStart(2, "0")}
                />
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              <View style={styles.timeColumn}>
                <PickerColumn
                  data={minutes}
                  selectedValue={tempMinute}
                  onValueChange={setTempMinute}
                  format={(val) => val.toString().padStart(2, "0")}
                />
              </View>
            </View>
          </View>
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
          </View>
          <CustomButton
            title="Kaydet"
            onPress={onConfirm}
            style={styles.saveButton}
            textStyle={[Typography.styles.h6Medium, { color: "white" }]}
          />
        </View>
      </Modal>
    );
  };

  const renderDiaperHistory = () => {
    if (todayRecords.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Diaper width={60} height={60} />
          <Text style={styles.emptyStateText}>
            Bugün bebeğinizin bez değişimini{"\n"}kaydetmediniz
          </Text>
        </View>
      );
    }

    return todayRecords.map((record) => (
      <View key={record.id} style={styles.historyItem}>
        <DiaperBackground width={44} height={44} />
        <View style={styles.historyItemContent}>
          <Text style={styles.historyItemTitle}>Bez Değişimi</Text>
          <Text style={styles.historyItemTime}>
            {new Date(record.time).getHours().toString().padStart(2, "0")}:
            {new Date(record.time).getMinutes().toString().padStart(2, "0")}
          </Text>
        </View>
      </View>
    ));
  };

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
              Bez Takibi
            </Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={24} height={24} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.newTitle}>Yeni Bez Bilgisi Ekle</Text>
        <View style={styles.bottleContent}>
          <Diaper width={105} height={105} />

          <TouchableOpacity
            onPress={() => {
              setTempDay(new Date().getDate());
              setTempMonth(new Date().getMonth());
              setTempHour(new Date().getHours());
              setTempMinute(new Date().getMinutes());
              setBottleTimeModalVisible(true);
            }}
          >
            <CustomInput
              label="Bez Değiştirme Zamanı"
              placeholder="Tarih ve Saat Seçin"
              value={
                bottleTime
                  ? `${bottleTime.getDate()} ${
                      months[bottleTime.getMonth()]
                    }, ${bottleTime
                      .getHours()
                      .toString()
                      .padStart(2, "0")}:${bottleTime
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}`
                  : ""
              }
              editable={false}
              pointerEvents="none"
              labelStyle={[
                Typography.styles.h7Medium,
                { color: Colors.neutral[500] },
              ]}
              inputContainerStyle={styles.inputBorder}
              style={styles.inputSpacing}
            />
          </TouchableOpacity>

          <TouchableOpacity
            disabled={!bottleTime}
            onPress={handleBottleEntry} // burası eklendi
            style={{ alignSelf: "center", marginTop: 0, width: 200 }}
          >
            <LinearGradient
              colors={
                !bottleTime ? ["#A3B2F5", "#A3C9F5"] : ["#6781F5", "#54A2FE"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.manualButtonGradient}
            >
              <View style={styles.manualButtonContent}>
                <ButtonPlus width={24} height={24} />
                <Text style={styles.manualButtonText}>Kaydet</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Bez Geçmişi</Text>
          {renderDiaperHistory()}
        </View>
      </ScrollView>

      <DateTimePicker
        visible={isBottleTimeModalVisible}
        title="Tarih ve Saat Seç"
        onConfirm={() => {
          const year = new Date().getFullYear();
          const newDate = new Date(
            year,
            tempMonth,
            tempDay,
            tempHour,
            tempMinute
          );
          setBottleTime(newDate);
          setBottleTimeModalVisible(false);
        }}
        onCancel={() => setBottleTimeModalVisible(false)}
      />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabyDiaperTrackingEnterDiaperScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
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
  backButton: { width: 40, alignItems: "flex-start" },
  title: { color: "#363F48", flex: 1, textAlign: "center" },
  notificationButton: { width: 40, alignItems: "flex-end" },
  scrollView: { flex: 1 },
  newTitle: {
    textAlign: "center",
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    marginTop: 48,
  },
  bottleContent: { alignItems: "center", gap: 24, paddingTop: 24 },
  inputBorder: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  inputSpacing: { width: screenWidth - 32, marginBottom: 0 },
  saveBottleButton: { width: screenWidth - 180, marginTop: 8 },
  disabledButton: { opacity: 0.5 },
  historySection: {
    marginHorizontal: moderateScale(-16),
    marginTop: 38,
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: screenHeight * 0.4,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  historyTitle: {
    ...Typography.styles.h6SemiBold,
    color: "#363F48",
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 0,
    marginBottom: 12,
    marginHorizontal: 16,
  },
  historyItemContent: {
    flex: 1,
    flexDirection: "row", // yan yana
    justifyContent: "space-between", // baştan sona
    alignItems: "center",
    marginLeft: 16,
  },
  historyItemTitle: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginBottom: 2,
  },
  historyItemTime: {
    ...Typography.styles.bodySmallRegular,
    color: "#868C91",
  },
  emptyState: { alignItems: "center", paddingVertical: 100 },
  emptyStateText: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
    marginTop: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  modal: { justifyContent: "flex-end", margin: 0 },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 34 : 16,
  },
  modalHandle: {
    width: 62,
    height: 5,
    backgroundColor: "#363F48",
    borderRadius: 2.5,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
    textAlign: "center",
    marginBottom: 40,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: 40,
  },
  pickerSelector: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  pickersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  dayMonthColumn: { flex: 2, height: "100%" },
  timeColumn: { flex: 1, height: "100%" },
  pickerColumn: { flex: 1, height: "100%" },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  pickerText: { ...Typography.styles.h7Medium, color: "#AFB2B6" },
  pickerTextSelected: { ...Typography.styles.h6Medium, color: "#363F48" },
  timeSeparator: {
    ...Typography.styles.h5Medium,
    color: "#363F48",
    marginHorizontal: 2,
  },
  dividerContainer: {
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    width: "100%",
    marginBottom: 26,
  },
  saveButton: { marginBottom: 8 },
  // Button styles
  manualButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  manualButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  manualButtonText: {
    ...Typography.styles.h6Medium,
    color: "#fff",
  },
});
