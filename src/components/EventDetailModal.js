// components/EventDetailModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from "react-native";
import Modal from "react-native-modal";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";

// ✅ YENİ: useAuth import
import { useAuth } from "../context/AuthContext";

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

  // ✅ YENİ: deleteCalendarEvent fonksiyonu
  const { deleteCalendarEvent } = useAuth();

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

  const getEventTitle = () => {
    const originalTitle = event.title || "";

    if (event.type === "hatirlatma") {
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

  const getEventTime = () => {
    if (event.time && typeof event.time === "string") {
      return event.time;
    }
    return null;
  };

  const handleEdit = () => {
    onClose();
    if (onEdit) {
      setTimeout(() => {
        onEdit({
          ...event,
          title: event.title?.replace(/^Hatırlatma - /, "") || event.title,
        });
      }, 300);
    }
  };

  // ✅ YENİ: Delete handler
  const handleDelete = () => {
    Alert.alert(
      "Etkinliği Sil",
      "Bu etkinliği silmek istediğinizden emin misiniz?",
      [
        {
          text: "İptal",
          style: "cancel",
        },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              const eventType =
                event.type === "randevu" ? "appointments" : "reminders";

              const result = await deleteCalendarEvent(eventType, event.id);

              if (result.success) {
                console.log("✅ Event silindi");
                onClose();

                // ✅ Parent component'e bildir (CalendarScreen refresh için)
                if (onEdit) {
                  // onEdit fonksiyonunu refresh trigger olarak kullan
                  setTimeout(() => {
                    // CalendarScreen'de loadCurrentMonth tetiklenecek
                  }, 100);
                }
              } else {
                Alert.alert(
                  "Hata",
                  "Etkinlik silinemedi. Lütfen tekrar deneyin.",
                );
              }
            } catch (error) {
              console.error("❌ Delete hatası:", error);
              Alert.alert("Hata", "Bir hata oluştu. Lütfen tekrar deneyin.");
            }
          },
        },
      ],
    );
  };

  const modalMaxWidth = isSmallDevice ? scale(300) : scale(335);
  const eventNote = getEventNote();
  const eventTime = getEventTime();
  const eventTitle = getEventTitle();

  return (
    <>
      {/* Expo StatusBar - modal açıkken light style */}
      {visible && <StatusBar style="light" />}

      <Modal
        isVisible={visible}
        onBackdropPress={onClose}
        onBackButtonPress={onClose}
        backdropOpacity={0.5}
        backdropColor="#000000"
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver
        useNativeDriverForBackdrop
        hideModalContentWhileAnimating
        style={styles.modal}
        statusBarTranslucent
      >
        <View style={[styles.modalContainer, { maxWidth: modalMaxWidth }]}>
          <View style={styles.contentWrapper}>
            {/* Date Header */}
            <Text style={styles.dateHeader}>{formatDate(event.date)}</Text>

            {isReminderOrAppointment && (
              <View style={styles.eventContainer}>
                <View
                  style={[
                    styles.colorBar,
                    { backgroundColor: getEventColor() },
                  ]}
                />
                <View style={styles.eventContent}>
                  {/* Title */}
                  <Text style={styles.titleText}>{eventTitle}</Text>

                  {/* Time */}
                  {eventTime && (
                    <Text style={styles.timeText}>{eventTime}</Text>
                  )}

                  {/* Note */}
                  {eventNote && (
                    <Text style={styles.noteText}>{eventNote}</Text>
                  )}
                </View>
              </View>
            )}

            {/* ✅ YENİ: Action Buttons Row */}
            <View style={styles.actionButtonsRow}>
              {/* Delete Button */}
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDelete}
                activeOpacity={0.8}
              >
                <Text style={styles.deleteButtonText}>Sil</Text>
              </TouchableOpacity>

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
        </View>
      </Modal>
    </>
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

  // ✅ YENİ: Action Buttons Row
  actionButtonsRow: {
    flexDirection: "row",
    gap: HorizontalSpacing.sm,
  },

  // ✅ YENİ: Delete Button
  deleteButton: {
    flex: 1,
    borderRadius: scale(100),
    backgroundColor: "#FEE2E2", // Light red background
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FCA5A5", // Red border
  },
  deleteButtonText: {
    ...TextStyles.h6Medium,
    color: "#DC2626", // Red text
    textAlign: "center",
  },

  // ✅ GÜNCELLEME: Edit Button (artık flex:1)
  editButton: {
    flex: 1,
    borderRadius: scale(100),
    overflow: "hidden",
  },
  editButtonGradient: {
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.md,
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
