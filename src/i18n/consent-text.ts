import type { LanguageCode } from "./languages";

// The banner lives in the root layout, outside the translated pages, so it carries its own words.
const en = {
  cookies: "Cookies", long: "We use cookies to run the site and, with your consent, to measure traffic.", short: "We use cookies.",
  policy: "Cookie policy", or: "or", settings: "Settings", accept: "Accept", reject: "Reject", title: "Cookie settings", close: "Close cookie settings",
  necessary: "Necessary", necessaryText: "Cart, checkout and security. Always on.", always: "Always on",
  analytics: "Analytics", analyticsText: "Anonymous traffic data to improve the site.", marketing: "Marketing", marketingText: "Ads on Meta and Google based on your visit.",
  save: "Save choices", acceptAll: "Accept all",
};

export const CONSENT_TEXT: Readonly<Record<LanguageCode, typeof en>> = {
  en,
  ar: {
    cookies: "ملفات تعريف الارتباط", long: "نستخدم ملفات تعريف الارتباط لتشغيل الموقع، ولقياس الزيارات بموافقتك.", short: "نستخدم ملفات تعريف الارتباط.",
    policy: "سياسة ملفات الارتباط", or: "أو", settings: "الإعدادات", accept: "موافق", reject: "رفض", title: "إعدادات ملفات الارتباط", close: "إغلاق الإعدادات",
    necessary: "ضرورية", necessaryText: "السلة وإتمام الطلب والأمان. مفعّلة دائماً.", always: "مفعّلة دائماً",
    analytics: "التحليلات", analyticsText: "بيانات زيارات مجهولة الهوية لتحسين الموقع.", marketing: "التسويق", marketingText: "إعلانات على Meta وGoogle بناءً على زيارتك.",
    save: "حفظ الاختيارات", acceptAll: "قبول الكل",
  },
  ru: {
    cookies: "Файлы cookie", long: "Мы используем cookie для работы сайта и, с вашего согласия, для подсчёта посещений.", short: "Мы используем cookie.",
    policy: "Политика cookie", or: "или", settings: "Настройки", accept: "Принять", reject: "Отклонить", title: "Настройки cookie", close: "Закрыть настройки cookie",
    necessary: "Необходимые", necessaryText: "Корзина, оформление заказа и безопасность. Всегда включены.", always: "Всегда включены",
    analytics: "Аналитика", analyticsText: "Анонимные данные о посещениях, чтобы улучшать сайт.", marketing: "Реклама", marketingText: "Реклама в Meta и Google на основе вашего визита.",
    save: "Сохранить выбор", acceptAll: "Принять все",
  },
  ms: {
    cookies: "Kuki", long: "Kami menggunakan kuki untuk menjalankan laman ini dan, dengan persetujuan anda, untuk mengukur trafik.", short: "Kami menggunakan kuki.",
    policy: "Dasar kuki", or: "atau", settings: "Tetapan", accept: "Terima", reject: "Tolak", title: "Tetapan kuki", close: "Tutup tetapan kuki",
    necessary: "Perlu", necessaryText: "Troli, daftar keluar dan keselamatan. Sentiasa aktif.", always: "Sentiasa aktif",
    analytics: "Analitik", analyticsText: "Data trafik tanpa nama untuk menambah baik laman ini.", marketing: "Pemasaran", marketingText: "Iklan di Meta dan Google berdasarkan lawatan anda.",
    save: "Simpan pilihan", acceptAll: "Terima semua",
  },
  vi: {
    cookies: "Cookie", long: "Chúng tôi dùng cookie để trang web hoạt động và, nếu bạn đồng ý, để đo lượng truy cập.", short: "Chúng tôi dùng cookie.",
    policy: "Chính sách cookie", or: "hoặc", settings: "Cài đặt", accept: "Chấp nhận", reject: "Từ chối", title: "Cài đặt cookie", close: "Đóng cài đặt cookie",
    necessary: "Cần thiết", necessaryText: "Giỏ hàng, thanh toán và bảo mật. Luôn bật.", always: "Luôn bật",
    analytics: "Phân tích", analyticsText: "Dữ liệu truy cập ẩn danh để cải thiện trang web.", marketing: "Marketing", marketingText: "Quảng cáo trên Meta và Google dựa trên lượt truy cập của bạn.",
    save: "Lưu lựa chọn", acceptAll: "Chấp nhận tất cả",
  },
  th: {
    cookies: "คุกกี้", long: "เราใช้คุกกี้เพื่อให้เว็บไซต์ทำงาน และหากคุณยินยอม เพื่อวัดจำนวนผู้เข้าชม", short: "เราใช้คุกกี้",
    policy: "นโยบายคุกกี้", or: "หรือ", settings: "ตั้งค่า", accept: "ยอมรับ", reject: "ปฏิเสธ", title: "ตั้งค่าคุกกี้", close: "ปิดการตั้งค่าคุกกี้",
    necessary: "จำเป็น", necessaryText: "ตะกร้า การชำระเงิน และความปลอดภัย เปิดตลอด", always: "เปิดตลอด",
    analytics: "การวิเคราะห์", analyticsText: "ข้อมูลการเข้าชมแบบไม่ระบุตัวตน เพื่อปรับปรุงเว็บไซต์", marketing: "การตลาด", marketingText: "โฆษณาบน Meta และ Google ตามการเข้าชมของคุณ",
    save: "บันทึกตัวเลือก", acceptAll: "ยอมรับทั้งหมด",
  },
  fr: {
    cookies: "Cookies", long: "Nous utilisons des cookies pour faire fonctionner le site et, avec votre accord, pour mesurer l'audience.", short: "Nous utilisons des cookies.",
    policy: "Politique de cookies", or: "ou", settings: "Paramètres", accept: "Accepter", reject: "Refuser", title: "Paramètres des cookies", close: "Fermer les paramètres des cookies",
    necessary: "Nécessaires", necessaryText: "Panier, paiement et sécurité. Toujours actifs.", always: "Toujours actifs",
    analytics: "Mesure d'audience", analyticsText: "Données de fréquentation anonymes pour améliorer le site.", marketing: "Marketing", marketingText: "Publicités sur Meta et Google selon votre visite.",
    save: "Enregistrer mes choix", acceptAll: "Tout accepter",
  },
};
