// screens/UserAgreementScreen.js
// FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendirme eklendi

import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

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

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";

const UserAgreementScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();

  const handleBackPress = () => {
    navigation.goBack();
  };

  // FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendir
  // getParent() ile modal/nested stack'ten root stack'e çıkıp navigate et
  const handleNotificationPress = () => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate("Notifications");
    } else {
      navigation.navigate("Notifications");
    }
  };

  const userAgreementContent = `Bu Kullanım Koşulları, JUNIORS Ticaret Yazılım Limited Şirketi ("Juniors", "biz") tarafından geliştirilen Minik Adımlar mobil uygulamasını ("Uygulama") kullanımınıza ilişkin koşulları düzenlemektedir. Uygulamayı kullanarak bu koşulları kabul etmiş sayılırsınız.

1. Kabul
Uygulamayı indirerek veya kullanarak bu Kullanım Koşulları'nı ve Gizlilik Politikamızı kabul etmiş olursunuz. Koşulları kabul etmiyorsanız Uygulamayı kullanmayınız.

2. Kullanım Şartları
Uygulamayı yalnızca kişisel ve ticari olmayan amaçlarla kullanabilirsiniz. Aşağıdaki eylemler yasaktır:
- Uygulamayı kötüye kullanmak, tersine mühendislik uygulamak veya kaynak koduna erişmeye çalışmak
- Başkalarının verilerine izinsiz erişmeye çalışmak
- Uygulamayı yasadışı amaçlarla kullanmak
- Uygulamanın güvenliğini tehlikeye atacak herhangi bir eylemde bulunmak

3. Hesap
Uygulamayı kullanmak için bir hesap oluşturmanız gerekmektedir. Hesabınızın güvenliğinden ve hesabınız üzerinden gerçekleştirilen tüm işlemlerden siz sorumlusunuz. Hesap bilgilerinizi üçüncü şahıslarla paylaşmayınız. 18 yaşından küçük kişiler uygulamayı kullanamaz.

4. İçerik ve Veriler
Uygulamaya girdiğiniz tüm veriler (bebek profili, günlük takip bilgileri, fotoğraflar vb.) size aittir. Bu verileri yalnızca size hizmet sunmak amacıyla kullanıyoruz. Verilerinizin nasıl işlendiğine ilişkin ayrıntılar için Gizlilik Politikamızı inceleyiniz.

5. Hizmetin Kullanılabilirliği
Uygulamayı kesintisiz ve hatasız sunmak için azami çabayı göstermekteyiz. Ancak bakım, güncelleme veya teknik nedenlerle hizmette geçici kesintiler yaşanabilir. Bu tür kesintilerden doğan zararlardan sorumlu tutulamayız.

6. Fikri Mülkiyet
Uygulamaya ait tüm içerik, tasarım, logo ve yazılım JUNIORS Ticaret Yazılım Limited Şirketi'ne aittir ve telif hukuku kapsamında korunmaktadır. İzinsiz kullanım yasaktır.

7. Sorumluluk Sınırlaması
ÖNEMLİ: Minik Adımlar bir bebek takip uygulamasıdır. Sunduğumuz bilgiler yalnızca kayıt ve takip amaçlıdır, tıbbi tavsiye niteliği taşımaz. Sağlık konularında mutlaka bir uzmana danışınız.
Uygulamanın kullanımından doğabilecek doğrudan veya dolaylı zararlardan, yasal olarak zorunlu olmadıkça, sorumlu tutulamayız.

8. Hesap Silme
Hesabınızı istediğiniz zaman silebilirsiniz. Hesap silme talebiniz için info@minikadimlar.site adresine e-posta gönderebilir veya minikadimlar.site/hesap-silme adresini ziyaret edebilirsiniz. Verileriniz 30 gün içinde kalıcı olarak silinir.

9. Değişiklikler
Bu koşulları zaman zaman güncelleyebiliriz. Önemli değişikliklerde uygulama içi bildirim veya e-posta ile bilgilendireceğiz. Güncel koşullara her zaman minikadimlar.site/kullanim-kosullari adresinden ulaşabilirsiniz.

10. Uygulanacak Hukuk
Bu Kullanım Koşulları Türk hukukuna tabidir. Uyuşmazlıklarda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.

İletişim
E-posta: info@minikadimlar.site
Web: minikadimlar.site`;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
            <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text
              testID="user_agreement_title"
              accessibilityLabel="user_agreement_title"
              style={styles.title}
            >
              Kullanıcı Sözleşmesi
            </Text>
          </View>
          {/* FIX: TouchableOpacity ile sarıldı, onPress eklendi */}
          <TouchableOpacity
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <Notification
              width={36}
              height={36}
              style={styles.notificationIcon}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.whiteContainer}>
          <Text style={styles.agreementText}>{userAgreementContent}</Text>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default UserAgreementScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#F7F7F7",
  },
  safeArea: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing.md,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  arrowLeftIcon: {
    fill: palette.gray500,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Content
  whiteContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    padding: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["3xl"],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  agreementText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    textAlign: "justify",
    lineHeight: moderateScale(22),
  },
});
