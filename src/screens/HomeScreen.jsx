// import {
//   StyleSheet,
//   Text,
//   View,
//   Platform,
//   ScrollView,
//   StatusBar as RNStatusBar,
//   Dimensions,
//   Image,
//   TouchableOpacity,
//   ImageBackground,
// } from "react-native";
// import React from "react";

// import { SafeAreaView } from "react-native-safe-area-context";
// import { LinearGradient } from "expo-linear-gradient";
// import { Typography } from "../constants/Typography";
// import { Colors } from "../constants/Colors";
// import Profil from "../../assets/icons/Profil.svg";
// import Notification from "../../assets/icons/Notification.svg";
// import NotificationEmpty from "../../assets/icons/NotificationEmpty.svg";
// import CardBaby from "../../assets/icons/CardBaby.svg";
// import Story1 from "../../assets/icons/Story1.svg";
// import Story2 from "../../assets/icons/Story2.svg";
// import FluentEmoji from "../../assets/icons/FluentEmoji.svg";
// import ArrowRight from "../../assets/icons/ArrowRight.svg";

// import Discount from "../../assets/icons/Discount.svg";
// import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
// import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";
// import Img1 from "../../assets/icons/Img1.svg";
// import Img2 from "../../assets/icons/Img2.svg";
// import SmallHeart from "../../assets/icons/SmallHeart.svg";
// import BigHeart from "../../assets/icons/BigHeart.svg";
// import HomeRectangle from "../../assets/icons/HomeRectangle.svg";
// import MultyStar from "../../assets/icons/MultyStar.svg";
// import HomeFill from "../../assets/icons/HomeFill.svg";
// import HomeEmpty from "../../assets/icons/HomeEmpty.svg";
// import TabBabyFill from "../../assets/icons/TabBabyFill.svg";
// import TabBabyEmpty from "../../assets/icons/TabBabyEmpty.svg";
// import BooksavedFill from "../../assets/icons/BooksavedFill.svg";
// import BookSavedEmpty from "../../assets/icons/BookSavedEmpty.svg";
// import CalendarFill from "../../assets/icons/CalendarFill.svg";
// import CalendarEmpty from "../../assets/icons/CalendarEmpty.svg";
// // Responsive helpers
// const { width, height } = Dimensions.get("window");
// const scale = (size) => (width / 375) * size;
// const verticalScale = (size) => (height / 812) * size;
// const moderateScale = (size, factor = 0.5) =>
//   size + (scale(size) - size) * factor;

// const HomeScreen = () => {
//   // Bebek verilerini burada tanımlayın - API'den gelecek
//   const babies = [
//     {
//       id: 1,
//       name: "Azra",
//       age: "3 Ay 25 Günlük",
//       height: "54 cm",
//       weight: "6,5 kg",
//       image: CardBaby,
//     },
//   ];

//   const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

//   // Bookmark state'leri
//   const [bookmarks, setBookmarks] = React.useState({
//     story1: true, // Kırmızı Başlıklı Kız başta kayıtlı
//     story2: false, // Rapunzel başta kayıtsız
//     Img1: true, // İlk Banyo başta kayıtlı
//     Img2: false, // Bebek Bakımı başta kayıtsız
//   });

//   const toggleBookmark = (itemId) => {
//     setBookmarks((prev) => ({
//       ...prev,
//       [itemId]: !prev[itemId],
//     }));
//   };

//   const renderBabyCard = () => {
//     if (babies.length === 0) {
//       return (
//         <TouchableOpacity style={styles.addBabyCard}>
//           <View style={styles.addBabyContent}>
//             <View style={styles.addBabyAvatar}>
//               <Text style={styles.addBabyIcon}>👶</Text>
//             </View>
//             <View style={styles.addBabyText}>
//               <Text style={styles.addBabyTitle}>Bebeğinizi Ekleyin</Text>
//               <Text style={styles.addBabySubtitle}>
//                 İlk bebeğinizi ekleyerek başlayın
//               </Text>
//             </View>
//           </View>
//           <View style={styles.addButton}>
//             <Text style={styles.addButtonText}>+</Text>
//           </View>
//         </TouchableOpacity>
//       );
//     }

//     const currentBaby = babies[currentBabyIndex];

//     return (
//       <LinearGradient
//         colors={["#6B75C7", "#394396"]}
//         locations={[0, 1]}
//         start={{ x: 0, y: 0 }}
//         end={{ x: 0, y: 1 }}
//         style={styles.babyCard}
//       >
//         <View
//           style={{
//             borderRadius: moderateScale(16),
//             padding: moderateScale(20),
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "space-between",
//             position: "relative",
//           }}
//         >
//           {/* Dekoratif Elementler */}
//           <MultyStar
//             style={[
//               styles.decorativeStar,
//               {
//                 position: "absolute",
//                 top: moderateScale(10),
//                 left: moderateScale(200),
//                 fontSize: moderateScale(12),
//                 opacity: 1,
//               },
//             ]}
//           />

//           <SmallHeart
//             style={[
//               styles.decorativeStar,
//               {
//                 position: "absolute",
//                 top: moderateScale(20),
//                 right: moderateScale(40),
//                 fontSize: moderateScale(8),
//                 opacity: 1,
//               },
//             ]}
//           />

//           <BigHeart
//             style={[
//               styles.decorativeStar,
//               {
//                 position: "absolute",
//                 bottom: moderateScale(30),
//                 right: moderateScale(80),
//                 fontSize: moderateScale(10),
//                 opacity: 1,
//               },
//             ]}
//           />

//           <View style={styles.babyInfo}>
//             <View style={styles.babyAvatar}>
//               <Image source={currentBaby.image} style={styles.babyImage} />
//             </View>
//             <View style={styles.babyDetails}>
//               <View style={styles.babyNameContainer}>
//                 <Text style={styles.babyName}>{currentBaby.name}</Text>
//               </View>
//               <Text style={styles.babyAge}>{currentBaby.age}</Text>
//               <View style={styles.babyStats}>
//                 <Text style={styles.statText}>Boy: {currentBaby.height}</Text>
//                 <Text style={styles.statText}>Kilo: {currentBaby.weight}</Text>
//               </View>
//             </View>
//           </View>
//           <TouchableOpacity style={styles.addButton}>
//             <Text style={styles.addButtonText}>+</Text>
//           </TouchableOpacity>
//         </View>
//       </LinearGradient>
//     );
//   };

//   const renderDots = () => {
//     if (babies.length <= 1) return null;

//     return (
//       <View style={styles.dotsContainer}>
//         {babies.map((_, index) => (
//           <TouchableOpacity
//             key={index}
//             style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
//             onPress={() => setCurrentBabyIndex(index)}
//           />
//         ))}
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Wave Background PNG - Organik dalga şekli */}

//       <RNStatusBar
//         translucent
//         backgroundColor="transparent"
//         barStyle="light-content"
//       />

//       {/* Header Section - Sabit */}
//       <View style={styles.headerContainer}>
//         <HomeRectangle
//           style={styles.waveBackground}
//           resizeMode="stretch"
//           imageStyle={styles.waveBackgroundImage}
//         />
//         <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

//         {/* User Info */}
//         <View style={styles.userInfo}>
//           <View style={styles.userSection}>
//             <View style={styles.userAvatar}>
//               <LinearGradient
//                 colors={["#6781F5", "#54A2FE"]}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 1 }}
//                 style={styles.userAvatarGradient}
//               >
//                 <Profil style={styles.userImage} />
//               </LinearGradient>
//             </View>

//             <View style={styles.userTextContainer}>
//               <Text
//                 style={[Typography.styles.bodyMediumRegular, styles.greeting]}
//               >
//                 Merhaba
//               </Text>
//               <Text style={[Typography.styles.h7SemiBold, styles.userName]}>
//                 Zeynep
//               </Text>
//             </View>
//           </View>
//           <TouchableOpacity style={styles.notificationContainer}>
//             <Notification style={styles.notificationImage} />
//             <LinearGradient
//               colors={["#6781F5", "#54A2FE"]}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.notificationBadge}
//             />
//           </TouchableOpacity>
//         </View>

//         {/* Baby Info Card */}
//         {renderBabyCard()}

//         {/* Dots Indicator */}
//         {renderDots()}
//       </View>

//       {/* Scrollable Content */}
//       <ScrollView
//         style={styles.scrollContainer}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Günlük Aktiviteler Kartı */}
//         <View style={styles.activityCardContainer}>
//           <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
//           <TouchableOpacity style={styles.activityCard}>
//             <View style={styles.activityIcon}>
//               <FluentEmoji style={styles.emojiImage} />
//             </View>
//             <Text style={[Typography.styles.bodyMedium, styles.activityText]}>
//               Bebeğiniz Bugün Nasıl?
//             </Text>
//             <ArrowRight style={styles.chevron} />
//           </TouchableOpacity>
//         </View>

//         {/* Birleşik İçerikler Kartı */}
//         <View style={styles.contentCardContainer}>
//           {/* Bebeğiniz İçin İçerikler - Kaydırılabilir */}
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
//             <TouchableOpacity>
//               <Text style={[Typography.styles.caption, styles.seeAllText]}>
//                 Hepsini Gör
//               </Text>
//             </TouchableOpacity>
//           </View>

//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             contentContainerStyle={styles.horizontalScrollContent}
//             style={styles.horizontalScroll}
//           >
//             <TouchableOpacity style={styles.storyCard}>
//               <View style={styles.contentImageContainer}>
//                 <Story1 style={styles.storyImage} />
//                 <TouchableOpacity
//                   style={styles.bookmarkIcon}
//                   onPress={() => toggleBookmark("story1")}
//                 >
//                   <Image
//                     source={bookmarks.story1 ? BookmarksFull : BookmarksEmpty}
//                   />
//                 </TouchableOpacity>
//               </View>
//               <View style={styles.redTextArea}>
//                 <Text style={styles.contentTitle}>Kırmızı Başlıklı Kız</Text>
//               </View>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.storyCard}>
//               <View style={styles.contentImageContainer}>
//                 <Story2 style={styles.storyImage} />
//                 <TouchableOpacity
//                   style={styles.bookmarkIcon}
//                   onPress={() => toggleBookmark("story2")}
//                 >
//                   <Image
//                     source={bookmarks.story2 ? BookmarksFull : BookmarksEmpty}
//                   />
//                 </TouchableOpacity>
//               </View>
//               <View style={styles.purpleTextArea}>
//                 <Text style={styles.contentTitle}>Rapunzel Masalı</Text>
//               </View>
//             </TouchableOpacity>
//           </ScrollView>

//           {/* Sizin İçin İçerikler - Çizgi olmadan */}
//           <View style={styles.parentSectionHeader}>
//             <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
//             <TouchableOpacity>
//               <Text style={[Typography.styles.caption, styles.seeAllText]}>
//                 Hepsini Gör
//               </Text>
//             </TouchableOpacity>
//           </View>

//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             contentContainerStyle={styles.horizontalScrollContent}
//             style={styles.horizontalScroll}
//           >
//             <View style={styles.parentContentCard}>
//               <Img1
//                 style={styles.parentContentImage}
//                 imageStyle={styles.parentContentImageStyle}
//               >
//                 <TouchableOpacity
//                   style={styles.parentBookmarkIcon}
//                   onPress={() => toggleBookmark("bathroom")}
//                 >
//                   <Image
//                     source={BookmarksFull.bathroom ? Save : BookmarksEmpty}
//                   />
//                 </TouchableOpacity>
//               </Img1>
//               <View style={styles.parentContentTitleContainer}>
//                 <Text style={styles.parentContentTitle}>İlk Banyo</Text>
//               </View>
//             </View>

//             <View style={styles.parentContentCard}>
//               <Img2
//                 style={styles.parentContentImage}
//                 imageStyle={styles.parentContentImageStyle}
//               >
//                 <TouchableOpacity
//                   style={styles.parentBookmarkIcon}
//                   onPress={() => toggleBookmark("Img2")}
//                 >
//                   <Image
//                     source={bookmarks.Img2 ? BookmarksFull : BookmarksEmpty}
//                   />
//                 </TouchableOpacity>
//               </Img2>
//               <View style={styles.parentContentTitleContainer}>
//                 <Text style={styles.parentContentTitle}>Bebek Bakımı</Text>
//               </View>
//             </View>
//           </ScrollView>
//         </View>

//         {/* İndirim Kartı */}
//         <Discount
//           style={styles.discountCard}
//           imageStyle={styles.discountBackgroundImage}
//         >
//           <View style={styles.discountOverlay}>
//             <View style={styles.discountContent}>
//               <Text style={[Typography.styles.h7Bold, styles.discountTitle]}>
//                 {Platform.OS === "ios" ? "%30 İNDİRİM" : "%30 INDIRIM"}
//               </Text>
//               <Text
//                 style={[
//                   Typography.styles.labelXSmallMedium,
//                   styles.discountSubtitle,
//                 ]}
//               >
//                 Pişiği Önlemeye Yardımcı
//               </Text>
//             </View>
//           </View>
//         </Discount>

//         {/* Premium Kartı */}
//         {/* <View style={styles.premiumCard}>
//           <View style={styles.titleContainer}>
//             <ImageBackground
//               source={Ellipse}
//               style={styles.ellipseTitleBackground}
//               imageStyle={styles.ellipseTitleImage}
//             >
//               <Text
//                 style={[
//                   Typography.styles.gloriaHallelujah,
//                   styles.premiumTitle,
//                 ]}
//               >
//                 Minik adımlar
//               </Text>
//             </ImageBackground>
//           </View>

//           <Text
//             style={[Typography.styles.labelMedium, styles.premiumDescription]}
//           >
//             Bebeğinizin gelişim yolculuğu boyunca ayrıcalıklardan yararlanmak
//             için Minik Adımlar Premium'u şimdi keşfedin!
//           </Text>

//           <TouchableOpacity style={styles.premiumButton}>
//             <Image source={PremiumIcon} />
//             <Text
//               style={[Typography.styles.bodyMedium, styles.premiumButtonText]}
//             >
//               Premium'u Keşfet
//             </Text>
//           </TouchableOpacity>
//         </View> */}
//       </ScrollView>

//       <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
//     </View>
//   );
// };

// export default HomeScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F5F5F5",
//   },

//   // SafeArea Styles
//   safeAreaTop: {
//     flex: 0,
//   },

//   bottomSafeArea: {
//     flex: 0,
//     backgroundColor: "#F5F5F5",
//   },

//   scrollContainer: {
//     flex: 1,
//   },

//   scrollContent: {
//     flexGrow: 1,
//     paddingBottom: verticalScale(100),
//   },

//   // Header Gradient Styles
//   headerGradient: {
//     paddingHorizontal: moderateScale(20),
//     paddingTop: verticalScale(8),
//     paddingBottom: verticalScale(40),
//   },

//   // Wave Background PNG - Organik dalga şekli
//   waveBackground: {
//     position: "absolute",
//     top: 0,
//     left: -moderateScale(10), // soldan biraz taşır
//     right: -moderateScale(10), // sağdan da taşır
//     width: width + moderateScale(20), // ekran genişliğini biraz aş
//     height: verticalScale(240),
//     zIndex: 0, // -1 yerine 0 yapın
//   },

//   // ImageBackground için imageStyle ekleyin
//   waveBackgroundImage: {
//     resizeMode: "stretch",
//   },

//   // headerContainer'a backgroundColor ekleyin (fallback için)
//   headerContainer: {
//     position: "relative",
//     paddingHorizontal: moderateScale(16), // scroll içindeki card’larla aynı hizaya getirmek için
//     paddingTop: verticalScale(16), // üstten boşluk
//     paddingBottom: verticalScale(12),
//   },

//   // SafeAreaTop'a zIndex ekleyin
//   safeAreaTop: {
//     flex: 0,
//     zIndex: 1, // İçeriğin üstte görünmesi için
//   },

//   // userInfo'ya da zIndex ekleyin
//   userInfo: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: verticalScale(20),
//     zIndex: 1, // İçeriğin üstte görünmesi için
//   },
//   userSection: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   userAvatar: {
//     width: moderateScale(52),
//     height: moderateScale(52),
//     borderRadius: moderateScale(26),
//     borderWidth: 2,
//     borderColor: "#FFFFFF",
//     overflow: "hidden",
//     marginRight: moderateScale(12),
//   },
//   userAvatarGradient: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: moderateScale(26),
//   },
//   userImage: {
//     width: moderateScale(28),
//     height: moderateScale(28),
//     tintColor: "#FFFFFF",
//   },

//   userTextContainer: {
//     justifyContent: "center",
//     marginLeft: moderateScale(8), // gerekirse ayarlayın
//   },
//   greeting: {
//     color: Colors.neutral[300],
//     marginBottom: verticalScale(2),
//   },
//   userName: {
//     color: Colors.neutral[500],
//   },
//   notificationContainer: {
//     padding: moderateScale(8),
//     tintColor: Colors.neutral[500],
//     position: "relative",
//     justifyContent: "center", // dikey ortalama için
//   },
//   notificationImage: {
//     width: moderateScale(24),
//     height: moderateScale(24),
//   },
//   notificationBadge: {
//     position: "absolute",
//     top: moderateScale(6),
//     right: moderateScale(6),
//     width: moderateScale(12),
//     height: moderateScale(12),
//     borderRadius: moderateScale(6),
//     elevation: 4,
//   },

//   // Baby Card Styles
//   babyCard: {
//     borderRadius: moderateScale(16),
//     marginBottom: verticalScale(12),
//     overflow: "hidden",
//     padding: moderateScale(20), // eğer padding yoksa ekleyin veya artırın
//     height: verticalScale(135),
//   },
//   babyInfo: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   babyAvatar: {
//     width: moderateScale(70),
//     height: moderateScale(70),
//     borderRadius: moderateScale(35),
//     borderWidth: 3,
//     borderColor: "white",
//     marginRight: moderateScale(16),
//     overflow: "hidden",
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   babyImage: {
//     width: moderateScale(80),
//     height: moderateScale(80),
//     borderRadius: moderateScale(40),
//   },
//   babyDetails: {
//     flex: 1,
//   },
//   babyNameContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: verticalScale(4),
//   },
//   babyName: {
//     fontSize: moderateScale(24),
//     fontWeight: "bold",
//     color: "#FFFFFF",
//     marginRight: moderateScale(8),
//   },
//   starIcon: {
//     opacity: 0.8,
//   },
//   star: {
//     fontSize: moderateScale(16),
//   },
//   babyAge: {
//     fontSize: moderateScale(16),
//     color: "rgba(255, 255, 255, 0.9)",
//     marginBottom: verticalScale(10),
//   },
//   babyStats: {
//     flexDirection: "row",
//     gap: moderateScale(20),
//   },
//   statText: {
//     fontSize: moderateScale(14),
//     color: "rgba(255, 255, 255, 0.8)",
//   },

//   // Add Baby Card
//   addBabyCard: {
//     width: 340,
//     height: 140,
//     borderRadius: moderateScale(12),
//     borderWidth: 2,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//     borderStyle: "dashed",
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: moderateScale(20),
//   },
//   addBabyContent: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   addBabyAvatar: {
//     borderRadius: moderateScale(40),
//     marginRight: moderateScale(16),
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   addBabyIcon: {
//     fontSize: moderateScale(32),
//   },
//   addBabyText: {
//     flex: 1,
//   },
//   addBabyTitle: {
//     fontSize: moderateScale(20),
//     fontWeight: "bold",
//     color: "#FFFFFF",
//   },
//   addBabySubtitle: {
//     fontSize: moderateScale(14),
//     color: "rgba(255, 255, 255, 0.8)",
//   },

//   // Add Button
//   addButton: {
//     width: moderateScale(44),
//     height: moderateScale(44),
//     borderRadius: moderateScale(22),
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//     justifyContent: "center",
//     alignItems: "center",
//     zIndex: 2,
//   },
//   addButtonText: {
//     fontSize: moderateScale(24),
//     color: "#404A9D",
//     fontWeight: "300",
//   },

//   // Dots Indicator
//   dotsContainer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: moderateScale(8),
//   },
//   dot: {
//     width: moderateScale(8),
//     height: moderateScale(8),
//     borderRadius: moderateScale(4),
//     backgroundColor: "rgba(255, 255, 255, 0.4)",
//   },
//   activeDot: {
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//   },

//   // Activity Card Container
//   activityCardContainer: {
//     backgroundColor: "#FFFFFF",
//     marginHorizontal: moderateScale(16),
//     marginTop: verticalScale(16),
//     borderRadius: moderateScale(16),
//     padding: moderateScale(16),
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//   },

//   // Content Card Container
//   contentCardContainer: {
//     backgroundColor: "#FFFFFF",
//     marginHorizontal: moderateScale(16),
//     marginTop: verticalScale(16),
//     borderRadius: moderateScale(16),
//     padding: moderateScale(16),
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//   },

//   cardTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "700",
//     color: "#2D3748",
//     marginBottom: verticalScale(12),
//   },

//   sectionTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "700",
//     color: "#2D3748",
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: verticalScale(12),
//   },
//   seeAllText: {
//     fontSize: moderateScale(14),
//     fontWeight: "500",
//     color: "#8B5CF6",
//   },

//   activityCard: {
//     backgroundColor: "#FEF6F7",
//     borderRadius: moderateScale(12),
//     paddingRight: moderateScale(16),
//     paddingLeft: moderateScale(16),
//     paddingTop: 8,
//     paddingBottom: 8,
//     flexDirection: "row",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     elevation: 1,
//   },

//   activityIcon: {
//     width: moderateScale(48),
//     height: moderateScale(48),
//     borderRadius: moderateScale(24),
//     backgroundColor: "#FEE2E2",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: moderateScale(16),
//   },
//   emojiImage: {
//     width: moderateScale(28),
//     height: moderateScale(28),
//   },
//   activityText: {
//     flex: 1,
//     fontSize: moderateScale(16),
//     color: Colors.neutral[500],
//     textDecorationLine: "none",
//   },
//   chevron: {
//     width: moderateScale(24),
//     height: moderateScale(24),
//     color: Colors.neutral[500],
//   },

//   // Horizontal Scroll Styles
//   horizontalScroll: {
//     marginTop: verticalScale(8),
//   },
//   horizontalScrollContent: {
//     paddingRight: moderateScale(16),
//     gap: moderateScale(12),
//   },

//   // Story Card Styles
//   storyCard: {
//     width: moderateScale(200),
//     borderRadius: moderateScale(12),
//     backgroundColor: "#FFFFFF",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 2,
//     overflow: "hidden",
//   },
//   redTextArea: {
//     backgroundColor: "#E6E0DE",
//     paddingHorizontal: moderateScale(12),
//     paddingVertical: moderateScale(16),
//   },

//   purpleTextArea: {
//     backgroundColor: "#E3E2FF",
//     paddingHorizontal: moderateScale(12),
//     paddingVertical: moderateScale(16),
//   },
//   contentImageContainer: {
//     position: "relative",
//   },
//   storyImage: {
//     width: "100%",
//     height: verticalScale(120),
//     resizeMode: "cover",
//   },

//   // Bookmark Icon
//   bookmarkIcon: {
//     position: "absolute",
//     top: moderateScale(12),
//     right: moderateScale(12),
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//     borderRadius: moderateScale(8),
//     padding: moderateScale(6),
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.2,
//     shadowRadius: 2,
//     elevation: 3,
//     zIndex: 10,
//   },
//   contentTitle: {
//     fontSize: moderateScale(14),
//     color: "#4A5568",
//     textAlign: "center",
//     fontWeight: "600",
//   },

//   // Parent Section Header
//   parentSectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(24),
//     marginBottom: verticalScale(12),
//   },

//   // Parent Content Card Styles
//   parentContentCard: {
//     width: moderateScale(200),
//     height: verticalScale(118),
//     borderRadius: moderateScale(12),
//     overflow: "hidden",
//     position: "relative",
//     backgroundColor: "#FFF",
//   },
//   parentContentImage: {
//     width: "100%",
//     flex: 1,
//     position: "relative",
//   },
//   parentContentImageStyle: {
//     borderTopLeftRadius: moderateScale(12),
//     borderTopRightRadius: moderateScale(12),
//     resizeMode: "cover",
//   },

//   // Parent için özel bookmark stili
//   parentBookmarkIcon: {
//     position: "absolute",
//     top: moderateScale(12),
//     right: moderateScale(12),
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//     borderRadius: moderateScale(8),
//     padding: moderateScale(6),
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.2,
//     shadowRadius: 2,
//     elevation: 3,
//     zIndex: 10,
//   },

//   // Title container - Beyaz container (soldaki tasarım gibi)
//   parentContentTitleContainer: {
//     position: "absolute",
//     bottom: moderateScale(8),
//     left: moderateScale(8),
//     backgroundColor: "rgba(255, 255, 255, 0.9)", // Beyaz arka plan
//     paddingHorizontal: moderateScale(12),
//     paddingVertical: moderateScale(6),
//     borderRadius: moderateScale(16), // Yuvarlak köşeler
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },

//   parentContentTitle: {
//     fontSize: moderateScale(12),
//     color: "#4A5568", // Koyu gri renk
//     fontWeight: "600",
//     textAlign: "center",
//   },

//   // Discount Card
//   discountCard: {
//     marginHorizontal: moderateScale(16),
//     marginTop: verticalScale(20), // Üst boşluk artırıldı
//     borderRadius: moderateScale(16),
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//     height: verticalScale(120),
//   },
//   discountBackgroundImage: {
//     borderRadius: moderateScale(16),
//   },
//   discountOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(255, 255, 255, 0.1)",
//     justifyContent: "center",
//     paddingHorizontal: moderateScale(20),
//   },
//   discountContent: {
//     marginTop: -verticalScale(24),
//     alignItems: "flex-start",
//   },
//   discountTitle: {
//     fontSize: moderateScale(28),
//     marginBottom: verticalScale(4),
//   },
//   discountSubtitle: {
//     fontSize: moderateScale(14),
//   },

//   // Premium Card
//   premiumCard: {
//     backgroundColor: "#CEB2E6",
//     marginHorizontal: moderateScale(16),
//     marginTop: verticalScale(12),
//     borderRadius: moderateScale(16),
//     padding: moderateScale(20),
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   titleContainer: {
//     alignItems: "center",
//     marginBottom: verticalScale(12),
//   },
//   ellipseTitleBackground: {
//     paddingHorizontal: moderateScale(20),
//     paddingVertical: verticalScale(8),
//   },
//   ellipseTitleImage: {
//     resizeMode: "contain",
//   },
//   premiumTitle: {
//     textAlign: "center",
//   },
//   premiumDescription: {
//     color: "#363F48",
//     textAlign: "center",
//     marginBottom: verticalScale(20),
//   },
//   premiumButton: {
//     backgroundColor: "#E7D8F3",
//     borderRadius: moderateScale(25),
//     paddingVertical: verticalScale(12),
//     paddingHorizontal: moderateScale(24),
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 10,
//   },
//   premiumButtonText: {
//     color: "#2B323A",
//     textDecorationLine: "none",
//   },
//   decorativeStar: {
//     color: "rgba(255, 255, 255, 0.7)",
//     zIndex: 1,
//   },
// });
