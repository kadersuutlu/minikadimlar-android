// utils/growthValidation.js
// ============================================================
// Büyüme takibi (boy / kilo / baş çevresi) yardımcıları.
//
// NOT: Bu dosyada ölçüm aralığı / girdi doğrulaması YOKTUR. Ürün tarafından
//   onaylanmış resmi bir min/max tanımı bulunmadığı için (GROWTH-005/010/013/020)
//   bu tür kurallar bilinçli olarak eklenmemiştir.
// ============================================================

/**
 * "Kaydedilen Büyüme" kayıtlarını ölçüm tarihine göre YENİDEN ESKİYE sıralar.
 * Aynı tarihli kayıtlarda sonradan eklenen (büyük id) önce gelir.
 * Sıra backend'in dönüş sırasına (ekleme sırasına) bağlı DEĞİLDİR; böylece
 * "Son Ölçülen" her zaman en yeni tarihli kayıttan okunur.
 *
 * @param {Array} records
 * @param {string} dateField - "heightDate" | "weightDate" | "headCircumferenceDate"
 * @returns {Array}
 */
export const sortGrowthRecordsByDateDesc = (records, dateField) => {
  const datePart = (record) => String(record?.[dateField] ?? "").split("T")[0];
  const idNumber = (record) => {
    const n = Number(record?.id);
    return isNaN(n) ? 0 : n;
  };

  return [...records].sort((a, b) => {
    const dateA = datePart(a);
    const dateB = datePart(b);
    if (dateA !== dateB) return dateA < dateB ? 1 : -1;
    return idNumber(b) - idNumber(a);
  });
};
