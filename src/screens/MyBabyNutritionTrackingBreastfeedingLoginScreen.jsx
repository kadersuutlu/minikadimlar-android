import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Modal from "react-native-modal";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import ButtonPlus from "../../assets/icons/ButtonPlus.svg";
import BreastfeedingIcon from "../../assets/icons/HistoryEmzirme.svg";
import BreastfeedingIconEmpty from "../../assets/icons/BreastfeedingIconEmpty.svg";
import BottleIcon from "../../assets/icons/HistoryBiberon.svg";
import BottleIconEmpty from "../../assets/icons/BottleIconEmpty.svg";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";
import { moderateScale } from "react-native-size-matters";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const ITEM_HEIGHT = moderateScale(40);
const VISIBLE_ITEMS = 3;

const MyBabyNutritionTrackingBreastfeedingLoginScreen = () => {
  const navigation = useNavigation();
  const {
    addNutritionRecord,
    getTodayNutritionRecords,
    calculateTotalFeeding,
    clearNutritionRecords,
  } = useAuth();

  const [activeTab, setActiveTab] = useState("emzirme");
  const [isLeftActive, setIsLeftActive] = useState(false);
  const [isRightActive, setIsRightActive] = useState(false);

  const [leftElapsedTime, setLeftElapsedTime] = useState(0);
  const [rightElapsedTime, setRightElapsedTime] = useState(0);

  const leftStartRef = useRef(null);
  const rightStartRef = useRef(null);
  const leftIntervalRef = useRef(null);
  const rightIntervalRef = useRef(null);

  // Bottle entry states
  const [bottleAmount, setBottleAmount] = useState(null);
  const [bottleTime, setBottleTime] = useState(null);
  const [isBottleAmountModalVisible, setBottleAmountModalVisible] =
    useState(false);
  const [isBottleTimeModalVisible, setBottleTimeModalVisible] = useState(false);

  // Picker temp values
  const [tempDay, setTempDay] = useState(new Date().getDate());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth());
  const [tempHour, setTempHour] = useState(new Date().getHours());
  const [tempMinute, setTempMinute] = useState(new Date().getMinutes());

  // Bottle amount picker
  const [tempHundreds, setTempHundreds] = useState(0);
  const [tempTens, setTempTens] = useState(0);
  const [tempOnes, setTempOnes] = useState(0);

  const todayRecords = getTodayNutritionRecords();
  const totalFeedingFromContext = calculateTotalFeeding();

  const formatTime = (ms) => {
    if (!ms || isNaN(ms) || ms <= 0) return "00:00:00";
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  };

  const handleLeftPress = async () => {
    try {
      if (!isLeftActive && !isRightActive) {
        const start = Date.now();
        leftStartRef.current = start;
        setLeftElapsedTime(0);
        setIsLeftActive(true);

        leftIntervalRef.current = setInterval(() => {
          setLeftElapsedTime(Date.now() - leftStartRef.current);
        }, 1000);

        setLeftElapsedTime(Date.now() - start);
      } else if (isLeftActive) {
        clearInterval(leftIntervalRef.current);
        const end = Date.now();

        const startIso = new Date(leftStartRef.current).toISOString();
        const endIso = new Date(end).toISOString();
        await addNutritionRecord({
          type: "breastfeeding",
          side: "left",
          startDate: startIso,
          endDate: endIso,
          method: "timer",
        });

        leftStartRef.current = null;
        leftIntervalRef.current = null;
        setIsLeftActive(false);
        setLeftElapsedTime(0);
      }
    } catch (err) {
      console.warn("Left timer error:", err);
      clearInterval(leftIntervalRef.current);
      leftStartRef.current = null;
      leftIntervalRef.current = null;
      setIsLeftActive(false);
      setLeftElapsedTime(0);
    }
  };

  const handleRightPress = async () => {
    try {
      if (!isRightActive && !isLeftActive) {
        const start = Date.now();
        rightStartRef.current = start;
        setRightElapsedTime(0);
        setIsRightActive(true);

        rightIntervalRef.current = setInterval(() => {
          setRightElapsedTime(Date.now() - rightStartRef.current);
        }, 1000);

        setRightElapsedTime(Date.now() - start);
      } else if (isRightActive) {
        clearInterval(rightIntervalRef.current);
        const end = Date.now();

        const startIso = new Date(rightStartRef.current).toISOString();
        const endIso = new Date(end).toISOString();
        await addNutritionRecord({
          type: "breastfeeding",
          side: "right",
          startDate: startIso,
          endDate: endIso,
          method: "timer",
        });

        rightStartRef.current = null;
        rightIntervalRef.current = null;
        setIsRightActive(false);
        setRightElapsedTime(0);
      }
    } catch (err) {
      console.warn("Right timer error:", err);
      clearInterval(rightIntervalRef.current);
      rightStartRef.current = null;
      rightIntervalRef.current = null;
      setIsRightActive(false);
      setRightElapsedTime(0);
    }
  };

  useEffect(() => {
    return () => {
      if (leftIntervalRef.current) clearInterval(leftIntervalRef.current);
      if (rightIntervalRef.current) clearInterval(rightIntervalRef.current);
    };
  }, []);

  const handleBottleEntry = async () => {
    if (!bottleAmount || !bottleTime) return;

    await addNutritionRecord({
      type: "bottle",
      amount: bottleAmount,
      time: bottleTime.toISOString(),
      method: "bottle",
    });

    setBottleAmount(null);
    setBottleTime(null);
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

  // Amount picker için özel data - başta ve sonda ekstra itemlar
  const createPickerData = (start, end) => {
    const data = generateArray(start, end);
    // Başta ve sonda birer tane ekstra item ekle (görünür ama seçilemez)
    return [null, ...data, null];
  };

  const hundreds = createPickerData(0, 9);
  const tens = createPickerData(0, 9);
  const ones = createPickerData(0, 9);

  const PickerColumn = ({
    data,
    selectedValue,
    onValueChange,
    format,
    showAllItems = true,
  }) => {
    const scrollViewRef = useRef(null);

    useEffect(() => {
      const index = data.findIndex((item) => {
        if (item === null) return false;
        if (typeof item === "object") {
          return (
            item.day === selectedValue.day && item.month === selectedValue.month
          );
        }
        return item === selectedValue;
      });
      if (index !== -1 && scrollViewRef.current) {
        // index - 1 yaparak bir üst satırı göster
        // Böylece seçili item ortada, üstte bir önceki, altta bir sonraki olur
        const scrollPosition = Math.max(0, (index - 1) * ITEM_HEIGHT);
        scrollViewRef.current.scrollTo({
          y: scrollPosition,
          animated: false,
        });
      }
    }, []);

    const handleScroll = (event) => {
      const yOffset = event.nativeEvent.contentOffset.y;
      // Ortadaki item'ın index'ini bul (yOffset + 1 satır)
      const index = Math.round(yOffset / ITEM_HEIGHT) + 1;
      if (data[index] !== undefined && data[index] !== null) {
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
          contentContainerStyle={{}}
        >
          {data.map((item, index) => {
            const isSelected =
              item !== null &&
              (typeof item === "object"
                ? item.day === selectedValue.day &&
                  item.month === selectedValue.month
                : item === selectedValue);

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pickerItem,
                  isSelected && styles.pickerItemSelected,
                ]}
                onPress={() => {
                  if (item !== null) {
                    onValueChange(item);
                    // Tıklanan item'ı ortaya al (index - 1)
                    const scrollPosition = Math.max(
                      0,
                      (index - 1) * ITEM_HEIGHT
                    );
                    scrollViewRef.current?.scrollTo({
                      y: scrollPosition,
                      animated: true,
                    });
                  }
                }}
                disabled={item === null}
              >
                <Text
                  style={[
                    styles.pickerText,
                    isSelected && styles.pickerTextSelected,
                    item === null && { opacity: 0 },
                  ]}
                >
                  {item === null
                    ? ""
                    : format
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

  const AmountPicker = ({ visible, onConfirm, onCancel }) => {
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
          <Text style={styles.modalTitle}>Beslenme Miktarı</Text>

          <View style={styles.pickerContainer}>
            <View style={styles.pickerSelector} />
            <View style={styles.amountPickerRow}>
              <View style={styles.amountPickerColumn}>
                <PickerColumn
                  data={hundreds}
                  selectedValue={tempHundreds}
                  onValueChange={setTempHundreds}
                  format={(val) => val.toString()}
                />
              </View>
              <View style={styles.amountPickerColumn}>
                <PickerColumn
                  data={tens}
                  selectedValue={tempTens}
                  onValueChange={setTempTens}
                  format={(val) => val.toString()}
                />
              </View>
              <View style={styles.amountPickerColumn}>
                <PickerColumn
                  data={ones}
                  selectedValue={tempOnes}
                  onValueChange={setTempOnes}
                  format={(val) => val.toString()}
                />
              </View>
              <Text style={styles.mlText}>ml</Text>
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

  const renderHistory = () => {
    return todayRecords
      .slice()
      .reverse()
      .map((record, index) => (
        <View key={record.id || index} style={styles.historyItem}>
          {record.type === "breastfeeding" ? (
            <BreastfeedingIcon width={44} height={44} />
          ) : (
            <BottleIcon width={44} height={44} />
          )}
          <View style={styles.historyItemContent}>
            <Text style={styles.historyItemTitle}>
              {record.type === "breastfeeding"
                ? record.side === "left"
                  ? "Sol"
                  : "Sağ"
                : "Biberon"}
            </Text>
            <Text style={styles.historyItemTime}>
              {record.type === "breastfeeding"
                ? `${new Date(record.startDate)
                    .getHours()
                    .toString()
                    .padStart(2, "0")}:${new Date(record.startDate)
                    .getMinutes()
                    .toString()
                    .padStart(2, "0")} - ${new Date(record.endDate)
                    .getHours()
                    .toString()
                    .padStart(2, "0")}:${new Date(record.endDate)
                    .getMinutes()
                    .toString()
                    .padStart(2, "0")}`
                : new Date(record.time).getHours().toString().padStart(2, "0") +
                  ":" +
                  new Date(record.time)
                    .getMinutes()
                    .toString()
                    .padStart(2, "0")}
            </Text>
          </View>
          <Text style={styles.historyItemDuration}>
            {record.type === "breastfeeding"
              ? `${Math.floor(
                  (new Date(record.endDate) - new Date(record.startDate)) /
                    (1000 * 60)
                )} Dakika`
              : `${record.amount} ml`}
          </Text>
        </View>
      ));
  };

  // Context'ten gelen toplam süreyi milisaniyeye çevir
  const getTotalMsFromContext = () => {
    const hours = totalFeedingFromContext?.hours || 0;
    const minutes = totalFeedingFromContext?.minutes || 0;
    return (hours * 3600 + minutes * 60) * 1000;
  };

  // Toplam milisaniye = Context'teki toplam + Aktif kronometreler
  const totalMsLive =
    getTotalMsFromContext() +
    (isLeftActive ? leftElapsedTime : 0) +
    (isRightActive ? rightElapsedTime : 0);

  const totalHours = Math.floor(totalMsLive / (1000 * 3600));
  const totalMinutes = Math.floor((totalMsLive % (1000 * 3600)) / (1000 * 60));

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
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab("emzirme")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "emzirme" && styles.activeTabText,
            ]}
          >
            Emzirme
          </Text>
          <View style={styles.tabIndicatorContainer}>
            <View style={styles.inactiveTabIndicator} />
            {activeTab === "emzirme" && (
              <View style={styles.activeTabIndicator} />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab("biberon")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "biberon" && styles.activeTabText,
            ]}
          >
            Biberon
          </Text>
          <View style={styles.tabIndicatorContainer}>
            <View style={styles.inactiveTabIndicator} />
            {activeTab === "biberon" && (
              <View style={styles.activeTabIndicator} />
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* //Developer Mode - Clear Data Button */}
      {/* {__DEV__ && (
        <View style={styles.devContainer}>
          <TouchableOpacity
            style={styles.devClearButton}
            onPress={async () => {
              Alert.alert(
                "Verileri Temizle",
                "Tüm beslenme kayıtları silinecek. Emin misiniz?",
                [
                  {
                    text: "İptal",
                    style: "cancel",
                  },
                  {
                    text: "Temizle",
                    style: "destructive",
                    onPress: async () => {
                      await clearNutritionRecords();
                      Alert.alert(
                        "Başarılı",
                        "Tüm beslenme kayıtları temizlendi!"
                      );
                    },
                  },
                ]
              );
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.devClearButtonText}>
              🗑️ Beslenme Verilerini Temizle (DEV)
            </Text>
          </TouchableOpacity>
        </View>
      )} */}

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, minHeight: screenHeight }}
      >
        <View style={styles.content}>
          {activeTab === "emzirme" ? (
            <>
              <View style={styles.topSection}>
                <Text style={styles.totalLabel}>Toplam Emzirme Süresi</Text>
                <Text style={styles.totalValue}>
                  {String(totalHours).padStart(2, "0")}:
                  {String(totalMinutes).padStart(2, "0")}
                </Text>
              </View>

              <View style={styles.timerSection}>
                <View style={{ alignItems: "center" }}>
                  <TouchableOpacity
                    onPress={handleLeftPress}
                    activeOpacity={0.9}
                    style={[
                      styles.breastButton,
                      isLeftActive && styles.activeBreastButton,
                    ]}
                    disabled={isRightActive}
                  >
                    <Text
                      style={[
                        styles.breastLabel,
                        isLeftActive && styles.activeBreastLabel,
                      ]}
                    >
                      Sol
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.timerValue, { marginTop: 8 }]}>
                    {formatTime(leftElapsedTime)}
                  </Text>
                </View>

                <View style={{ alignItems: "center" }}>
                  <TouchableOpacity
                    onPress={handleRightPress}
                    activeOpacity={0.9}
                    style={[
                      styles.breastButton,
                      isRightActive && styles.activeBreastButton,
                    ]}
                    disabled={isLeftActive}
                  >
                    <Text
                      style={[
                        styles.breastLabel,
                        isRightActive && styles.activeBreastLabel,
                      ]}
                    >
                      Sağ
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.timerValue, { marginTop: 8 }]}>
                    {formatTime(rightElapsedTime)}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("MyBabyNutritionTrackingManualEntry")
                }
                disabled={isLeftActive || isRightActive}
                style={{ alignSelf: "center", marginTop: 0 }}
              >
                <LinearGradient
                  colors={
                    isLeftActive || isRightActive
                      ? ["#6781F5", "#54A2FE"]
                      : ["#A3B2F5", "#A3C9F5"]
                  }
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.manualButtonGradient}
                >
                  <View style={styles.manualButtonContent}>
                    <ButtonPlus width={24} height={24} />
                    <Text style={styles.manualButtonText}>
                      Emzirme Girişi Yap
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.bottleContent}>
              <BottleIconEmpty width={89} height={89} />
              <TouchableOpacity
                onPress={() => {
                  setTempHundreds(0);
                  setTempTens(0);
                  setTempOnes(0);
                  setBottleAmountModalVisible(true);
                }}
              >
                <CustomInput
                  label="Beslenme Miktarı"
                  placeholder="Miktarı Girin"
                  value={bottleAmount ? `${bottleAmount} ml` : ""}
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
                  const current = bottleTime || new Date();
                  setTempDay(current.getDate());
                  setTempMonth(current.getMonth());
                  setTempHour(current.getHours());
                  setTempMinute(current.getMinutes());
                  setBottleTimeModalVisible(true);
                }}
              >
                <CustomInput
                  label="Beslenme Zamanı"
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
              <View style={styles.saveBottleButtonContainer}>
                <CustomButton
                  title="Kaydet"
                  onPress={handleBottleEntry}
                  style={[
                    styles.saveBottleButton,
                    (!bottleAmount || !bottleTime) && styles.disabledButton,
                  ]}
                  disabled={!bottleAmount || !bottleTime}
                  textStyle={[Typography.styles.h6Medium, { color: "white" }]}
                />
                <View style={styles.plusIconContainer}>
                  <ButtonPlus width={24} height={24} />
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Beslenme Geçmişi</Text>
          {todayRecords.length === 0 ? (
            <View style={styles.emptyState}>
              {activeTab === "emzirme" ? (
                <BreastfeedingIconEmpty width={60} height={60} />
              ) : (
                <BreastfeedingIconEmpty width={60} height={60} />
              )}
              <Text style={styles.emptyStateText}>
                Bugün bebeğinizin beslenmesini{"\n"}kaydetmediniz
              </Text>
            </View>
          ) : (
            renderHistory()
          )}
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

      <AmountPicker
        visible={isBottleAmountModalVisible}
        onConfirm={() => {
          const amount = tempHundreds * 100 + tempTens * 10 + tempOnes;
          setBottleAmount(amount);
          setBottleAmountModalVisible(false);
        }}
        onCancel={() => setBottleAmountModalVisible(false)}
      />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default MyBabyNutritionTrackingBreastfeedingLoginScreen;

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
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
    marginTop: 10,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    position: "relative",
  },
  tabText: {
    ...Typography.styles.h6SemiBold,
    color: "#2B323A",
    textDecorationLine: "none",
  },
  tabIndicatorContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  activeTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#6781F5",
  },
  inactiveTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#D7D9DA",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 0,
  },
  topSection: {
    alignItems: "center",
    marginTop: 16,
  },
  totalLabel: {
    ...Typography.styles.bodyMediumRegular,
    color: "#5E656D",
  },
  totalValue: {
    ...Typography.styles.h1Medium,
    color: "#363F48",
  },
  timerSection: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginBottom: 32,
  },
  breastButton: {
    width: 130,
    height: 130,
    borderRadius: 200,
    backgroundColor: "#F0F3FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#CCD6FF",
  },
  activeBreastButton: {
    backgroundColor: "#8D9FF2",
    borderColor: "#CCD6FF",
    ...Platform.select({
      ios: {
        shadowColor: "#768CEF",
        shadowOffset: { width: 8, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 32,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  breastLabel: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    marginBottom: 8,
  },
  activeBreastLabel: {
    color: "#FFFFFF",
  },
  timerValue: {
    ...Typography.styles.h4Regular,
    color: "#363F48",
  },
  activeTimerValue: {
    color: "#FFFFFF",
  },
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
  buttonGradient: {
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    ...Typography.styles.h6Medium,
    color: "white",
  },
  bottleContent: {
    alignItems: "center",
    gap: 24,
    paddingTop: 24,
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
  saveBottleButton: {
    width: "100%",
  },
  disabledButton: {
    opacity: 0.5,
  },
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
    marginLeft: 16,
    marginBottom: 16,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
  },
  historyItemContent: {
    flex: 1,
    marginLeft: 16,
  },
  historyItemTitle: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginBottom: 2,
  },
  historyItemTime: {
    ...Typography.styles.bodySmallRegular,
    color: "#5E656D",
  },
  historyItemDuration: {
    ...Typography.styles.bodySmallRegular,
    color: "#868C91",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyStateText: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    marginTop: 16,
    textAlign: "center",
    lineHeight: 24,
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
    borderRadius: 2.5,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    ...Typography.styles.h6Medium,
    color: "#363F48",
    textAlign: "center",
    marginBottom: 24,
  },
  modalBody: {
    alignItems: "center",
  },
  modalIcon: {
    marginBottom: 32,
  },
  modalSaveButton: {
    width: "100%",
    marginTop: 24,
  },
  pickerContainer: {
    position: "relative",
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginBottom: 40,
    overflow: "hidden",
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
  amountPickerColumn: {
    width: 50,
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
  amountPickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 4,
  },
  pickerTextSelectedTime: {
    ...Typography.styles.h5Medium,
    color: "#363F48",
  },
  mlText: {
    ...Typography.styles.h5Medium,
    color: "#363F48",
    textAlign: "center",
    marginLeft: 8,
  },
  // Developer Mode Styles
  devContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  devClearButton: {
    backgroundColor: "#ff6b6b",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  devClearButtonText: {
    ...Typography.styles.h7Medium,
    color: "#FFFFFF",
  },
  saveBottleButtonContainer: {
    position: "relative",
    width: screenWidth - 180, // veya istediğiniz genişlik
    alignSelf: "center", // Butonu ortala
    marginTop: 8,
  },
  plusIconContainer: {
    position: "absolute",
    left: 50,
    top: "50%",
    marginTop: -12,
    zIndex: 1,
    pointerEvents: "none",
  },
});
