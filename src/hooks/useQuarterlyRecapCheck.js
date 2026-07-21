// src/hooks/useQuarterlyRecapCheck.js
// ✅ FIX: Unmount loop sorunu çözüldü
// - babies ve checkRecapEligibility ref ile tutuluyor (stale closure önleme)
// - useFocusEffect callback dependency'leri boş → her render'da yeniden tetiklenmiyor
// - Tetiklendi flag global module-level → re-mount'ta da korunuyor

import { useCallback, useEffect, useRef } from "react";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";

const HOME_TOOLTIP_KEY = "homeTooltipCompleted";

// Module-level flag — component remount/unmount'tan etkilenmez
let _recapTriggeredThisSession = false;

// Session sıfırlama (logout sonrası vs.)
export const resetRecapTriggerFlag = () => {
  _recapTriggeredThisSession = false;
};

const useQuarterlyRecapCheck = (babies, currentBabyIndex = 0) => {
  const navigation = useNavigation();
  const { checkRecapEligibility } = useAuth();

  // Ref'lerle takip — stale closure önler
  const babiesRef = useRef(babies);
  const checkFnRef = useRef(checkRecapEligibility);

  useEffect(() => {
    babiesRef.current = babies;
  }, [babies]);

  useEffect(() => {
    checkFnRef.current = checkRecapEligibility;
  }, [checkRecapEligibility]);

  useFocusEffect(
    useCallback(() => {
      // ✅ Boş dependency → useFocusEffect sadece focus/blur'da tetiklenir,
      // babies değiştiğinde tetiklenmez
      let cancelled = false;

      const run = async () => {
        // Module-level flag → bir kez tetiklendiyse bir daha tetikleme
        if (_recapTriggeredThisSession) {
          console.log("⏸️ Recap bu session'da zaten gösterildi");
          return;
        }

        // Bebekler henüz yüklenmemişse, biraz bekle ve tekrar dene
        // (HomeScreen mount olduğunda babies başlangıçta boş olabilir)
        let waitedMs = 0;
        const maxWaitMs = 5000; // max 5 saniye bekle
        const stepMs = 200;

        while (
          (!babiesRef.current || babiesRef.current.length === 0) &&
          waitedMs < maxWaitMs
        ) {
          if (cancelled) return;
          await new Promise((r) => setTimeout(r, stepMs));
          waitedMs += stepMs;
        }

        if (cancelled) return;

        if (!babiesRef.current || babiesRef.current.length === 0) {
          console.log("❌ Bebekler 5 saniye içinde yüklenmedi, recap iptal");
          return;
        }

        console.log("");
        console.log("🔍🔍🔍 ====== RECAP CHECK BAŞLADI ======");
        console.log("👶 babies.length:", babiesRef.current.length);

        // Tooltip kontrolü
        const hasTestBaby = babiesRef.current?.some((b) => b.name && b.name.toLowerCase().includes("test"));
        if (!hasTestBaby) {
          try {
            const tooltipCompleted = await AsyncStorage.getItem(HOME_TOOLTIP_KEY);
            if (tooltipCompleted !== "true") {
              console.log("⏸️ Home tooltip henüz tamamlanmamış");
              return;
            }
          } catch (e) {
            console.warn("⚠️ Tooltip okuma hatası:", e);
          }
        } else {
          console.log("🔬 [Recap Check] 🧪 Test bebeği mevcut, tooltip kontrolü bypass ediliyor");
        }

        if (cancelled) return;

        // Eligibility kontrolü
        const eligibility = await checkFnRef.current();
        console.log("📊 Eligibility:", JSON.stringify(eligibility));

        if (cancelled) return;
        if (!eligibility?.babyId) {
          console.log("❌ Hak kazanan bebek yok");
          return;
        }

        // ✅ Module-level flag SET et — recap navigate edilecek
        _recapTriggeredThisSession = true;

        console.log("✅ HAK KAZANDI! Bebek:", eligibility.babyName);
        console.log("🚀 Recap navigate ediliyor...");

        // Direkt navigate — timeout yok, çünkü timeout sırasında focus
        // değişebilir ve "isActive = false" yapardı
        navigation.navigate("Recap", { babyId: eligibility.babyId });
      };

      run();

      return () => {
        cancelled = true;
      };
    }, []), // ✅ EMPTY DEPS — sadece focus/blur tetikler
  );
};

export default useQuarterlyRecapCheck;
