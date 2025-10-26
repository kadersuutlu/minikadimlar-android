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
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";
import { Typography } from "../constants/Typography";
import Notification from "../../assets/icons/Notification.svg";
import { Colors } from "../constants/Colors";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";

const { width: screenWidth } = Dimensions.get("window");

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 3;

const MyBabyNutritionTrackingManualEntryScreen = () => {
  const navigation = useNavigation();
  const { addNutritionRecord } = useAuth();

  const [manualStartDate, setManualStartDate] = useState(null);
  const [manualEndDate, setManualEndDate] = useState(null);
  const [isStartPickerVisible, setStartPickerVisible] = useState(false);
  const [isEndPickerVisible, setEndPickerVisible] = useState(false);

  // Picker temp values
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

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

  const handleManualEntry = async () => {
    if (!manualStartDate || !manualEndDate) return;

    await addNutritionRecord({
      type: "breastfeeding",
      startDate: manualStartDate.toISOString(),
      endDate: manualEndDate.toISOString(),
      method: "manual",
    });

    navigation.goBack();
  };

  const handleBackPress = () => navigation.goBack();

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
              Beslenme Takibi
            </Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
            </TouchableOpacity>
            <View style={styles.placeholder} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.topSection}>
            <Text style={styles.pageTitle}>Geçmiş Emzirme Girişi</Text>
            <BreastfeedingIconEmpty width={87} height={105} />
          </View>

          <View style={styles.formSection}>
            <TouchableOpacity
              onPress={() => {
                const current = manualStartDate || new Date();
                setTempDay(current.getDate());
                setTempMonth(current.getMonth());
                setTempHour(current.getHours());
                setTempMinute(current.getMinutes());
                setStartPickerVisible(true);
              }}
            >
              <CustomInput
                label="Emzirme Başlangıç Zamanı"
                placeholder="Tarih ve Saat Seçin"
                value={
                  manualStartDate
                    ? `${manualStartDate.getDate()} ${
                        months[manualStartDate.getMonth()]
                      }, ${manualStartDate
                        .getHours()
                        .toString()
                        .padStart(2, "0")}:${manualStartDate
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
              onPress={() => {
                const current = manualEndDate || new Date();
                setTempDay(current.getDate());
                setTempMonth(current.getMonth());
                setTempHour(current.getHours());
                setTempMinute(current.getMinutes());
                setEndPickerVisible(true);
              }}
            >
              <CustomInput
                label="Emzirme Bitiş Zamanı"
                placeholder="Tarih ve Saat Seçin"
                value={
                  manualEndDate
                    ? `${manualEndDate.getDate()} ${
                        months[manualEndDate.getMonth()]
                      }, ${manualEndDate
                        .getHours()
                        .toString()
                        .padStart(2, "0")}:${manualEndDate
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
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomButtonContainer}>
        <CustomButton
          title="Emzirme Girişi Yap"
          onPress={handleManualEntry}
          style={[
            styles.submitButton,
            (!manualStartDate || !manualEndDate) && styles.disabledButton,
          ]}
          disabled={!manualStartDate || !manualEndDate}
          textStyle={[Typography.styles.h6Medium, { color: "white" }]}
        />
      </View>

      {/* Date Time Pickers */}
      <DateTimePicker
        visible={isStartPickerVisible}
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
          setManualStartDate(newDate);
          setStartPickerVisible(false);
        }}
        onCancel={() => setStartPickerVisible(false)}
      />

      <DateTimePicker
        visible={isEndPickerVisible}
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
          setManualEndDate(newDate);
          setEndPickerVisible(false);
        }}
        onCancel={() => setEndPickerVisible(false)}
      />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabyNutritionTrackingManualEntryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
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
    alignItems: "flex-end",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  topSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  pageTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    marginBottom: 32,
  },
  formSection: {
    gap: 24,
  },
  inputBorder: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  inputSpacing: {
    width: screenWidth - 32,
    marginBottom: 0,
  },
  bottomButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
  },
  submitButton: {
    marginBottom: 16,
    width: "100%",
  },
  disabledButton: {
    opacity: 0.5,
  },

  // Modal styles
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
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

  // Picker styles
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
    zIndex: 0,
  },
  pickersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  dayMonthColumn: {
    flex: 2,
    height: "100%",
  },
  timeColumn: {
    flex: 1,
    height: "100%",
  },
  pickerColumn: {
    flex: 1,
    height: "100%",
  },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  pickerItemSelected: {},
  pickerText: {
    ...Typography.styles.h7Medium,
    color: "#AFB2B6",
  },
  pickerTextSelected: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
  },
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
  saveButton: {
    marginBottom: 8,
  },
});
