/**
 * Token doğrulama ve geçerlilik süresi (expiration) kontrolü
 */
export const checkTokenStatus = (token) => {
  if (!token || typeof token !== "string" || !token.trim()) {
    return {
      isValid: false,
      isExpired: false,
      error: "Geçersiz veya eksik bağlantı.",
    };
  }

  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const decoded = JSON.parse(jsonPayload);

      const currentTime = Math.floor(Date.now() / 1000);

      const MAX_TOKEN_LIFETIME_SECONDS = 3 * 60 * 60; // 3 Saat (10.800 saniye)

      // exp kontrolü (expiration timestamp)
      if (decoded.exp && currentTime >= decoded.exp) {
        return {
          isValid: false,
          isExpired: true,
          error:
            "Şifre yenileme bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı talep edin.",
        };
      }

      // iat kontrolü (Oluşturulma tarihinden itibaren 3 saati geçmişse süresi dolmuş kabul et)
      if (decoded.iat && currentTime - decoded.iat > MAX_TOKEN_LIFETIME_SECONDS) {
        return {
          isValid: false,
          isExpired: true,
          error:
            "Şifre yenileme bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı talep edin.",
        };
      }
    }
  } catch (e) {
    console.warn("Token kontrol hatası:", e);
  }

  return { isValid: true, isExpired: false, error: null };
};
