import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import SleepingBaby from "../../assets/icons/SleepingBaby.svg";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useState, useRef, useEffect } from "react";
import Modal from "react-native-modal";
import { useAuth } from "../context/AuthContext";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 3;

const MyBabySleepTrackingLoginSleepScreen = () => {
  const navigation = useNavigation();
  const { addSleepRecord } = useAuth();

  const [isFormValid, setIsFormValid] = useState(false);
  const [isStartPickerVisible, setStartPickerVisible] = useState(false);
  const [isEndPickerVisible, setEndPickerVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // Temp values for picker
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  useEffect(() => {
    const isValid = startDate && endDate && endDate > startDate;
    setIsFormValid(isValid);
  }, [startDate, endDate]);

  const handleSave = async () => {
    if (!isFormValid) return;

    const result = await addSleepRecord({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      type: "manual",
    });

    if (result.success) {
      navigation.goBack();
    }
  };

  const handleBackPress = () => navigation.goBack();

  const getDaysInMonth = (month) => {
    const year = new Date().getFullYear();
    return new Date(year, month + 1, 0).getDate();
  };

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

  const formatDateTime = (date) => {
    if (!date) return "";
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, "0");
    const mins = date.getMinutes().toString().padStart(2, "0");
    return `${day}.${month}.${year} ${hours}:${mins}`;
  };

  const calculateSleepDuration = () => {
    if (!startDate || !endDate) return "0 Saat 0 Dakika";
    const diff = endDate - startDate;
    if (diff < 0) return "0 Saat 0 Dakika";
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours} Saat ${minutes} Dakika`;
  };

  const openStartPicker = () => {
    const current = startDate || new Date();
    setTempDay(current.getDate());
    setTempMonth(current.getMonth());
    setTempHour(current.getHours());
    setTempMinute(current.getMinutes());
    setStartPickerVisible(true);
  };

  const openEndPicker = () => {
    const current = endDate || new Date();
    setTempDay(current.getDate());
    setTempMonth(current.getMonth());
    setTempHour(current.getHours());
    setTempMinute(current.getMinutes());
    setEndPickerVisible(true);
  };

  const handleConfirmStart = () => {
    const year = new Date().getFullYear();
    const newDate = new Date(year, tempMonth, tempDay, tempHour, tempMinute);
    setStartDate(newDate);
    setStartPickerVisible(false);
  };

  const handleConfirmEnd = () => {
    const year = new Date().getFullYear();
    const newDate = new Date(year, tempMonth, tempDay, tempHour, tempMinute);
    setEndDate(newDate);
    setEndPickerVisible(false);
  };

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

  const DateTimePicker = ({ visible, onConfirm, onCancel }) => {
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
          <Text style={styles.modalTitle}>Tarih ve Saat Seç</Text>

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
              Uyku Ekle
            </Text>
            <View style={styles.placeholder} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.allContent}>
          <View style={styles.topSection}>
            <SleepingBaby width={75} height={75} />
            <View style={styles.sleepTitle}>
              <Text style={styles.totalSleepTime}>Toplam Uyku Süresi</Text>
              <Text style={styles.totalsleeptimeValue}>
                {calculateSleepDuration()}
              </Text>
            </View>
          </View>

          <View style={styles.formContainer}>
            <TouchableOpacity onPress={openStartPicker}>
              <CustomInput
                label="Uyku Başlangıç Zamanı"
                placeholder="Tarih ve Saat Seçin"
                placeholderTextColor="#868C91"
                labelStyle={[
                  Typography.styles.h7Medium,
                  { color: Colors.neutral[500] },
                ]}
                inputContainerStyle={styles.defaultInputBorder}
                style={styles.inputSpacing}
                editable={false}
                pointerEvents="none"
                value={formatDateTime(startDate)}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={openEndPicker}>
              <CustomInput
                label="Uyku Bitiş Zamanı"
                placeholder="Tarih ve Saat Seçin"
                placeholderTextColor="#868C91"
                labelStyle={[
                  Typography.styles.h7Medium,
                  { color: Colors.neutral[500] },
                ]}
                inputContainerStyle={styles.defaultInputBorder}
                style={styles.inputSpacing}
                editable={false}
                pointerEvents="none"
                value={formatDateTime(endDate)}
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.buttonWrapper}>
        <CustomButton
          title="Kaydet"
          onPress={handleSave}
          style={[styles.submitButton, !isFormValid && styles.disabledButton]}
          disabled={!isFormValid}
          textStyle={[
            Typography.styles.h6Medium,
            { color: isFormValid ? "white" : "white" },
          ]}
        />
      </View>

      <DateTimePicker
        visible={isStartPickerVisible}
        onConfirm={handleConfirmStart}
        onCancel={() => setStartPickerVisible(false)}
      />

      <DateTimePicker
        visible={isEndPickerVisible}
        onConfirm={handleConfirmEnd}
        onCancel={() => setEndPickerVisible(false)}
      />

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabySleepTrackingLoginSleepScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  bottomSafeArea: { backgroundColor: "#FFFFFF" },
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 100 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { width: 40, alignItems: "flex-start" },
  title: { color: "#363F48", flex: 1, textAlign: "center" },
  placeholder: { width: 40 },
  allContent: {
    paddingTop: 32,
    paddingHorizontal: 16,
  },
  topSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginBottom: 32,
  },
  sleepTitle: { gap: 2 },
  totalSleepTime: { ...Typography.styles.bodyMediumRegular, color: "#5E656D" },
  totalsleeptimeValue: { ...Typography.styles.h6Medium, color: "#363F48" },
  formContainer: { width: "100%" },
  inputSpacing: { marginBottom: 24 },
  defaultInputBorder: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  buttonWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
  },
  submitButton: {},
  disabledButton: {
    opacity: 0.5,
  },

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
    borderRadius: 2,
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
    top: ITEM_HEIGHT * 1,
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
    marginTop: 8,
  },
});
