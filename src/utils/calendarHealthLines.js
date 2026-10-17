// utils/calendarHealthLines.js
// ============================================================
// Takvim gün detayı — "Sağlık Takibi" satırları (DAYDETAIL-012..015)
//
// Eski davranış: Gün detayı sağlık satırlarını İKİ kaynaktan birleştiriyordu:
//   1) Takvim özet API'si  → "Bebeğimin dişi çıktı"
//   2) Sağlık kayıtları API'si → "Bebeğimin dişi çıktı - <kullanıcı notu>"
//   İki metin farklı olduğu için TEK bir kayıt bile alt alta iki satır
//   üretiyordu (yalnızca aşı/ilaç için metin bazlı filtre vardı).
//
// Yeni davranış: Kayıt bazlı (ID'li) sağlık listesi varsa satırlar yalnızca
//   ondan, her kayıt için bir satır olacak şekilde üretilir. Satır metni
//   kullanıcı notu değil, kategorinin sabit log metnidir.
//   Tekilleştirme yalnızca AYNI KAYIT ID'si için yapılır; aynı gün aynı türde
//   gerçekten iki ayrı kayıt varsa ikisi de gösterilir (birleştirme politikası
//   ürün kararıdır — bkz. HEALTH-020 notu).
// ============================================================

/**
 * @param {Array}    records        - Sağlık kayıtları (aynı güne ait)
 * @param {Function} getCategoryText - (category) => sabit log metni
 * @returns {string[]}
 */
export const buildHealthLinesFromRecords = (records, getCategoryText) => {
  if (!Array.isArray(records)) return [];

  const seenIds = new Set();
  const lines = [];

  records.forEach((record) => {
    if (!record) return;
    const id = record.id;
    const hasId = id !== undefined && id !== null && id !== "";
    if (hasId) {
      const key = String(id);
      // Aynı kayıt listede iki kez geldiyse bir kez göster
      if (seenIds.has(key)) return;
      seenIds.add(key);
    }
    lines.push(getCategoryText(record.category));
  });

  return lines;
};
