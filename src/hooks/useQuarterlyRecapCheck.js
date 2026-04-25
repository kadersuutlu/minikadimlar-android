// src/hooks/useQuarterlyRecapCheck.js
// 🐛 DEBUG VERSİYONU — Console'a tüm adımları yazdırır

import { useCallback, useRef } from "react";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";

const useQuarterlyRecapCheck = (babies, currentBabyIndex = 0) => {
  const navigation = useNavigation();
  const { checkRecapEligibility } = useAuth();
  const triggeredRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const run = async () => {
        console.log("🔍 ========== RECAP KONTROL BAŞLADI ==========");
        console.log("👶 babies.length:", babies?.length);
        console.log("👶 babies:", JSON.stringify(babies, null, 2));
        console.log("🎯 triggeredRef.current:", triggeredRef.current);

        if (!babies || babies.length === 0) {
          console.log("⚠️ Bebek yok veya henüz yüklenmedi, çıkıyor");
          return;
        }

        if (triggeredRef.current) {
          console.log("⚠️ Zaten tetiklenmiş, çıkıyor");
          return;
        }

        console.log("📞 checkRecapEligibility çağrılıyor...");
        const eligibility = await checkRecapEligibility();
        console.log("📊 Eligibility sonucu:", eligibility);

        if (!isActive) {
          console.log("⚠️ Component unmount oldu, çıkıyor");
          return;
        }

        if (!eligibility?.babyId) {
          console.log("❌ Hak kazanan bebek yok, recap gösterilmeyecek");
          return;
        }

        console.log(
          "✅ Recap gösterilecek! Bebek:",
          eligibility.babyName,
          "ID:",
          eligibility.babyId,
        );

        triggeredRef.current = true;

        setTimeout(() => {
          if (isActive) {
            console.log("🚀 Recap ekranına navigate ediliyor...");
            navigation.navigate("Recap", { babyId: eligibility.babyId });
          }
        }, 600);
      };

      run();

      return () => {
        isActive = false;
      };
    }, [babies, checkRecapEligibility, navigation]),
  );
};

export default useQuarterlyRecapCheck;
