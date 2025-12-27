// components/EventDetailModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  StatusBar,
  Platform,
} from "react-native";
import Modal from "react-native-modal";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

const EventDetailModal = ({ visible, onClose, event, onEdit }) => {
  const { width, height } = useWindowDimensions();

  if (!event) return null;

  const isReminderOrAppointment =
    event.type === "randevu" || event.type === "hatirlatma";

  const formatDate = (dateString) => {
    try {
      const [year, month, day] = dateString.split("-");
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
      return `${parseInt(day)} ${months[parseInt(month) - 1]}`;
    } catch {
      return dateString;
    }
  };

  const getEventColor = () => {
    const colors = {
      hatirlatma: "#DFE9FF",
      randevu: "#FADEE3",
      bez: "#D3C9C5",
      beslenme: "#D9B9DF",
      uyku: "#A5BFF3",
      buyume: "#CFD4FC",
      saglik: "#BFD9D3",
      ilkler: "#EEC093",
    };
    return colors[event.type] || "#DFE9FF";
  };

  // Event title'ı al - formatEventForDisplay'den gelen title kullanılmasın, orijinal title kullanılsın
  const getEventTitle = () => {
    // Orijinal title'ı kullan
    const originalTitle = event.title || "";

    // Hatırlatma için prefix ekle (eğer yoksa)
    if (event.type === "hatirlatma") {
      // Eğer zaten "Hatırlatma -" ile başlıyorsa tekrar ekleme
      if (
        originalTitle.startsWith("Hatırlatma -") ||
        originalTitle.startsWith("Hatırlatma - ")
      ) {
        return originalTitle;
      }
      return `Hatırlatma - ${originalTitle}`;
    }

    return originalTitle;
  };

  // Event notunu al - note veya notes olabilir
  const getEventNote = () => {
    if (
      event.note &&
      typeof event.note === "string" &&
      event.note.trim().length > 0
    ) {
      return event.note.trim();
    }
    if (
      event.notes &&
      typeof event.notes === "string" &&
      event.notes.trim().length > 0
    ) {
      return event.notes.trim();
    }
    return null;
  };

  // Event saatini al
  const getEventTime = () => {
    if (event.time && typeof event.time === "string") {
      return event.time;
    }
    return null;
  };

  const handleEdit = () => {
    onClose();
    if (onEdit) {
      // Küçük bir gecikme ile edit modalını aç
      setTimeout(() => {
        // Orijinal event verisini gönder (formatEventForDisplay'den değil)
        onEdit({
          ...event,
          // formatEventForDisplay tarafından eklenen alanları temizle
          title: event.title?.replace(/^Hatırlatma - /, "") || event.title,
        });
      }, 300);
    }
  };

  const handleModalShow = () => {
    StatusBar.setBarStyle("light-content");
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("rgba(0,0,0,0.5)", true);
    }
  };

  const handleModalHide = () => {
    StatusBar.setBarStyle("dark-content");
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("transparent", true);
    }
  };

  const modalMaxWidth = isSmallDevice ? scale(300) : scale(335);
  const eventNote = getEventNote();
  const eventTime = getEventTime();
  const eventTitle = getEventTitle();

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.5}
      backdropColor="#000000"
      animationIn="fadeIn"
      animationOut="fadeOut"
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}
      statusBarTranslucent
      onModalShow={handleModalShow}
      onModalHide={handleModalHide}
    >
      <View style={[styles.modalContainer, { maxWidth: modalMaxWidth }]}>
        <View style={styles.contentWrapper}>
          {/* Date Header */}
          <Text style={styles.dateHeader}>{formatDate(event.date)}</Text>

          {isReminderOrAppointment && (
            <View style={styles.eventContainer}>
              <View
                style={[styles.colorBar, { backgroundColor: getEventColor() }]}
              />
              <View style={styles.eventContent}>
                {/* Title */}
                <Text style={styles.titleText}>{eventTitle}</Text>

                {/* Time */}
                {eventTime && <Text style={styles.timeText}>{eventTime}</Text>}

                {/* Note */}
                {eventNote && <Text style={styles.noteText}>{eventNote}</Text>}
              </View>
            </View>
          )}

          {/* Edit Button */}
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEdit}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#6781F5", "#54A2FE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.editButtonGradient}
            >
              <Text style={styles.editButtonText}>Düzenle</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 0,
    paddingHorizontal: HorizontalSpacing.lg,
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    width: "100%",
    overflow: "hidden",
  },
  contentWrapper: {
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.xl,
    paddingBottom: VerticalSpacing.lg,
  },
  dateHeader: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    lineHeight: moderateScale(24),
    marginBottom: VerticalSpacing.md,
    textAlign: "left",
  },
  eventContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: VerticalSpacing.lg,
  },
  colorBar: {
    width: scale(4),
    borderRadius: scale(2),
    alignSelf: "stretch",
    marginRight: HorizontalSpacing.sm,
    minHeight: verticalScale(50),
  },
  eventContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  titleText: {
    ...TextStyles.bodyLargeMedium,
    fontSize: isSmallDevice ? moderateScale(15) : moderateScale(16),
    lineHeight: moderateScale(24),
    color: palette.gray500,
    textAlign: "left",
    marginBottom: VerticalSpacing["2xs"],
  },
  timeText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    textAlign: "left",
    marginBottom: VerticalSpacing.xs,
  },
  noteText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    textAlign: "left",
  },
  editButton: {
    borderRadius: scale(100),
    overflow: "hidden",
  },
  editButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  editButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default EventDetailModal;
