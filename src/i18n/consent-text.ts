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
    cookies: "ملفات تعريف الارتباط", long: "نستخدم ملفات تعريف الارتباط لتشغيل الموقع، ولقياس الزيارات بموافقتك.", short: "نستخدم الكوكيز.",
    policy: "سياسة ملفات الارتباط", or: "أو", settings: "الإعدادات", accept: "موافق", reject: "رفض", title: "إعدادات ملفات الارتباط", close: "إغلاق الإعدادات",
    necessary: "ضرورية", necessaryText: "السلة وإتمام الطلب والأمان. مفعّلة دائماً.", always: "مفعّلة دائماً",
    analytics: "التحليلات", analyticsText: "بيانات زيارات مجهولة الهوية لتحسين الموقع.", marketing: "التسويق", marketingText: "إعلانات على Meta وGoogle بناءً على زيارتك.",
    save: "حفظ الاختيارات", acceptAll: "قبول الكل",
  },
  ru: {
    cookies: "Файлы cookie", long: "Мы используем cookie для работы сайта и, с вашего согласия, для подсчёта посещений.", short: "Сайт с cookie.",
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
    cookies: "Cookie", long: "Chúng tôi dùng cookie để trang web hoạt động và, nếu bạn đồng ý, để đo lượng truy cập.", short: "Có dùng cookie.",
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
  ko: {
    cookies: "쿠키", long: "사이트 운영을 위해, 그리고 동의하시는 경우 방문 통계 측정을 위해 쿠키를 사용합니다.", short: "쿠키를 사용합니다.",
    policy: "쿠키 정책", or: "또는", settings: "설정", accept: "동의", reject: "거부", title: "쿠키 설정", close: "쿠키 설정 닫기",
    necessary: "필수", necessaryText: "장바구니, 결제, 보안. 항상 켜져 있습니다.", always: "항상 켜짐",
    analytics: "분석", analyticsText: "사이트 개선을 위한 익명 방문 데이터.", marketing: "마케팅", marketingText: "방문 기록을 바탕으로 한 Meta 및 Google 광고.",
    save: "선택 저장", acceptAll: "모두 동의",
  },
  ja: {
    cookies: "Cookie", long: "当サイトは、サイトを動作させるため、また同意いただいた場合はアクセス解析のためにCookieを使用します。", short: "Cookieを使用しています。",
    policy: "Cookieポリシー", or: "または", settings: "設定", accept: "同意する", reject: "拒否する", title: "Cookie設定", close: "Cookie設定を閉じる",
    necessary: "必須", necessaryText: "カート、購入手続き、セキュリティ。常に有効です。", always: "常に有効",
    analytics: "アクセス解析", analyticsText: "サイト改善のための匿名のアクセスデータ。", marketing: "マーケティング", marketingText: "訪問履歴に基づくMetaとGoogleの広告。",
    save: "選択を保存", acceptAll: "すべて同意する",
  },
  fr: {
    cookies: "Cookies", long: "Nous utilisons des cookies pour faire fonctionner le site et, avec votre accord, pour mesurer l'audience.", short: "Cookies.",
    policy: "Politique de cookies", or: "ou", settings: "Paramètres", accept: "Accepter", reject: "Refuser", title: "Paramètres des cookies", close: "Fermer les paramètres des cookies",
    necessary: "Nécessaires", necessaryText: "Panier, paiement et sécurité. Toujours actifs.", always: "Toujours actifs",
    analytics: "Mesure d'audience", analyticsText: "Données de fréquentation anonymes pour améliorer le site.", marketing: "Marketing", marketingText: "Publicités sur Meta et Google selon votre visite.",
    save: "Enregistrer mes choix", acceptAll: "Tout accepter",
  },
  kk: {
    cookies: "Cookie файлдары", long: "Сайттың жұмысы үшін, ал сіздің келісіміңізбен кірулерді өлшеу үшін cookie қолданамыз.", short: "Біз cookie қолданамыз.",
    policy: "Cookie саясаты", or: "немесе", settings: "Баптаулар", accept: "Келісемін", reject: "Бас тарту", title: "Cookie баптаулары", close: "Cookie баптауларын жабу",
    necessary: "Міндетті", necessaryText: "Себет, тапсырыс беру және қауіпсіздік. Әрқашан қосулы.", always: "Әрқашан қосулы",
    analytics: "Аналитика", analyticsText: "Сайтты жақсартуға арналған жасырын кіру деректері.", marketing: "Маркетинг", marketingText: "Сапарыңызға негізделген Meta мен Google жарнамасы.",
    save: "Таңдауды сақтау", acceptAll: "Барлығын қабылдау",
  },
  ky: {
    cookies: "Cookie файлдары", long: "Сайттын иштеши үчүн жана сиздин макулдугуңуз менен кирүүлөрдү эсептөө үчүн cookie колдонобуз.", short: "Биз cookie колдонобуз.",
    policy: "Cookie саясаты", or: "же", settings: "Жөндөөлөр", accept: "Макулмун", reject: "Баш тартуу", title: "Cookie жөндөөлөрү", close: "Cookie жөндөөлөрүн жабуу",
    necessary: "Милдеттүү", necessaryText: "Себет, буйрутма жана коопсуздук. Дайыма күйүк.", always: "Дайыма күйүк",
    analytics: "Аналитика", analyticsText: "Сайтты жакшыртуу үчүн аты жок кирүү маалыматтары.", marketing: "Маркетинг", marketingText: "Сиздин кирүүңүзгө жараша Meta жана Google жарнамасы.",
    save: "Тандоону сактоо", acceptAll: "Баарын кабыл алуу",
  },
  uz: {
    cookies: "Cookie fayllari", long: "Saytning ishlashi uchun va roziligingiz bilan tashriflarni oʻlchash uchun cookie fayllaridan foydalanamiz.", short: "Biz cookie ishlatamiz.",
    policy: "Cookie siyosati", or: "yoki", settings: "Sozlamalar", accept: "Roziman", reject: "Rad etish", title: "Cookie sozlamalari", close: "Cookie sozlamalarini yopish",
    necessary: "Zarur", necessaryText: "Savat, buyurtma va xavfsizlik. Doim yoqilgan.", always: "Doim yoqilgan",
    analytics: "Analitika", analyticsText: "Saytni yaxshilash uchun anonim tashrif maʼlumotlari.", marketing: "Marketing", marketingText: "Tashrifingizga asoslangan Meta va Google reklamalari.",
    save: "Tanlovni saqlash", acceptAll: "Hammasini qabul qilish",
  },
  tg: {
    cookies: "Cookie", long: "Мо cookie-ро барои кори сайт ва бо розигии шумо барои ҳисоби ташрифҳо истифода мебарем.", short: "Мо cookie истифода мебарем.",
    policy: "Сиёсати cookie", or: "ё", settings: "Танзимот", accept: "Розӣ", reject: "Рад кардан", title: "Танзимоти cookie", close: "Пӯшидани танзимоти cookie",
    necessary: "Ҳатмӣ", necessaryText: "Сабад, фармоиш ва амният. Ҳамеша фаъол.", always: "Ҳамеша фаъол",
    analytics: "Таҳлил", analyticsText: "Маълумоти беному нишони ташрифҳо барои беҳтар кардани сайт.", marketing: "Маркетинг", marketingText: "Рекламаи Meta ва Google дар асоси ташрифи шумо.",
    save: "Нигоҳ доштани интихоб", acceptAll: "Ҳамаро қабул кардан",
  },
  mn: {
    cookies: "Күүки", long: "Бид сайтыг ажиллуулахын тулд, мөн таны зөвшөөрлөөр хандалтыг хэмжихийн тулд күүки ашигладаг.", short: "Бид күүки ашигладаг.",
    policy: "Күүкины бодлого", or: "эсвэл", settings: "Тохиргоо", accept: "Зөвшөөрөх", reject: "Татгалзах", title: "Күүкины тохиргоо", close: "Күүкины тохиргоог хаах",
    necessary: "Зайлшгүй", necessaryText: "Сагс, захиалга, аюулгүй байдал. Үргэлж идэвхтэй.", always: "Үргэлж идэвхтэй",
    analytics: "Аналитик", analyticsText: "Сайтыг сайжруулах нэргүй хандалтын мэдээлэл.", marketing: "Маркетинг", marketingText: "Таны зочилсонд үндэслэсэн Meta болон Google зар.",
    save: "Сонголтоо хадгалах", acceptAll: "Бүгдийг зөвшөөрөх",
  },
  tk: {
    cookies: "Cookie faýllary", long: "Saýtyň işlemegi üçin we siziň razylygyňyz bilen girişleri ölçemek üçin cookie ulanýarys.", short: "Biz cookie ulanýarys.",
    policy: "Cookie syýasaty", or: "ýa-da", settings: "Sazlamalar", accept: "Kabul edýärin", reject: "Ret etmek", title: "Cookie sazlamalary", close: "Cookie sazlamalaryny ýapmak",
    necessary: "Hökmany", necessaryText: "Sebet, sargyt we howpsuzlyk. Elmydama işjeň.", always: "Elmydama işjeň",
    analytics: "Analitika", analyticsText: "Saýty gowulandyrmak üçin anonim giriş maglumatlary.", marketing: "Marketing", marketingText: "Saparyňyza esaslanýan Meta we Google mahabatlary.",
    save: "Saýlawy ýatda saklamak", acceptAll: "Hemmesini kabul etmek",
  },
  az: {
    cookies: "Kukilər", long: "Saytın işləməsi üçün və razılığınızla ziyarətləri ölçmək üçün kukilərdən istifadə edirik.", short: "Biz kukilərdən istifadə edirik.",
    policy: "Kuki siyasəti", or: "və ya", settings: "Ayarlar", accept: "Qəbul edirəm", reject: "İmtina", title: "Kuki ayarları", close: "Kuki ayarlarını bağla",
    necessary: "Zəruri", necessaryText: "Səbət, sifariş və təhlükəsizlik. Həmişə aktiv.", always: "Həmişə aktiv",
    analytics: "Analitika", analyticsText: "Saytı yaxşılaşdırmaq üçün anonim ziyarət məlumatları.", marketing: "Marketinq", marketingText: "Ziyarətinizə əsaslanan Meta və Google reklamları.",
    save: "Seçimi yadda saxla", acceptAll: "Hamısını qəbul et",
  },
};
