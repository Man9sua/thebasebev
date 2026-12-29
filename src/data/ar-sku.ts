import arabicSkuRoutes from "./arabic-sku-routes.json";

/**
 * Product pages that exist in Arabic as well as English, for the UAE.
 *
 * Arabic search for karak is large ("كرك" about 12,100 searches a month in the UAE,
 * "شاي كرك" about 2,900, Semrush, Dec 2026), so the chai latte flavours come first.
 * Only Arabic has these pages: every other language keeps the English product page.
 * Numbers (dose, cups, price) come from the product data, never typed here.
 */
export type ArabicSku = {
  /** Google title, without "| The Base". */
  title: string;
  h1: string;
  description: string;
  intro: readonly string[];
  /** Steps for one cup. Empty where the dose is not confirmed. */
  steps: readonly string[];
  ingredients?: string;
  faq: readonly { q: string; a: string }[];
  /** Show dose and cups from the product data. Off where the dose is not confirmed. */
  showDose: boolean;
};

const STEPS_KARAK = [
  "ضع 25 غ من القاعدة في إبريق الحليب.",
  "أضف 150 مل من الماء الساخن وحرّك حتى تذوب تماماً، أو بخّرها مع 150 مل من الحليب لكوب أغنى.",
  "اسكب في كوب 8 أونصات وقدّمه.",
] as const;

const FAQ_COMMON = [
  { q: "هل تحتوي على قهوة؟", a: "لا. القاعدة مصنوعة من الشاي الأسود مع الحليب والتوابل." },
  { q: "هل يمكن الحصول على عينة أولاً؟", a: "نعم. العينات مجانية للمقاهي. تواصل معنا عبر واتساب أو زر صالة العرض في القوز، من الاثنين إلى السبت من 9:00 إلى 18:00." },
] as const;

export const AR_SKU: Readonly<Record<string, ArabicSku>> = {
  "/chai-latte/chai-latte-karak-500g": {
    title: "بودرة شاي كرك 500 غ للمقاهي في الإمارات",
    h1: "بودرة شاي كرك، 500 غ",
    description: "بودرة شاي كرك للمقاهي: 25 غ و150 مل ماء ساخن، كوب كرك في 30 ثانية. 20 كوباً من العبوة، صُنعت في الإمارات.",
    intro: [
      "الكرك هو شاي الخليج القوي والحلو بالحليب والهيل. تحضيره على النار يحتاج إلى شاي أسود وحليب مبخر وسكر وهيل وعشر دقائق.",
      "مع قاعدة الكرك يجهز الكوب نفسه في 30 ثانية، وبالطعم نفسه في كل وردية: الشاي والحليب والسكر والهيل موجودة في القاعدة.",
    ],
    steps: STEPS_KARAK,
    ingredients: "سكر، حليب كامل الدسم مجفف، مبيض غير لبني (شراب الجلوكوز، دهون نباتية مهدرجة بالكامل، كازينات الصوديوم من الحليب)، بودرة شاي أسود سريع الذوبان، مستخلص طبيعي (هيل)، مُحلٍّ (سكرالوز E955، 0.02%). يحتوي على الحليب.",
    faq: [
      { q: "ما الفرق بين الكرك وشاي المسالا؟", a: "الكرك يغلب عليه الهيل وهو كثيف وحلو، أما المسالا فيضيف القرفة والقرنفل والزنجبيل. نصنع الاثنين بمقدار 25 غ للكوب." },
      ...FAQ_COMMON,
    ],
    showDose: true,
  },
  "/chai-latte/chai-latte-karak-saffron-500g": {
    title: "بودرة كرك بالزعفران 500 غ للمقاهي في الإمارات",
    h1: "بودرة كرك بالزعفران، 500 غ",
    description: "كرك بالزعفران للمقاهي: 25 غ من القاعدة مع 200 مل حليب مبخر. 20 كوباً من العبوة، صُنعت في الإمارات.",
    intro: [
      "كرك الزعفران هو الكرك الفاخر في الخليج: شاي قوي بالحليب والهيل مع الزعفران للون والرائحة.",
      "الزعفران مقاس داخل القاعدة، فلا حاجة لعدّ الخيوط، والكوب يخرج بالطعم نفسه كل مرة.",
    ],
    steps: [
      "ضع 25 غ من القاعدة و200 مل من الحليب في إبريق التبخير.",
      "بخّر حتى يصبح الحليب ناعماً وساخناً.",
      "اسكب في كوب 8 أونصات وزيّنه بقليل من الزعفران.",
    ],
    faq: [
      { q: "هل يمكن تحضيره بالماء؟", a: "الأفضل مع الحليب. في الماء تضيع رائحة الزعفران، لذلك نترك الماء للكرك الكلاسيكي." },
      ...FAQ_COMMON,
    ],
    showDose: true,
  },
  "/chai-latte/chai-latte-karak-ginger-500g": {
    title: "بودرة كرك بالزنجبيل 500 غ للمقاهي في الإمارات",
    h1: "بودرة كرك بالزنجبيل، 500 غ",
    description: "كرك بالزنجبيل للمقاهي: 25 غ و150 مل ماء ساخن أو حليب، جاهز في 30 ثانية. 20 كوباً من العبوة.",
    intro: [
      "الكرك نفسه بالشاي القوي والحليب والهيل، مع لمسة زنجبيل دافئة في النهاية. هو الكوب الذي يطلبه كثير من الضيوف في الشتاء.",
      "لا حاجة لتقشير الزنجبيل وغليه: الزنجبيل مقاس داخل القاعدة.",
    ],
    steps: STEPS_KARAK,
    faq: [
      { q: "هل الزنجبيل قوي؟", a: "دافئ وليس حارقاً. الشاي والهيل أولاً، والزنجبيل في النهاية." },
      ...FAQ_COMMON,
    ],
    showDose: true,
  },
  "/chai-latte/chai-latte-iced-karak-500g": {
    title: "بودرة كرك مثلج 500 غ للمقاهي في الإمارات",
    h1: "بودرة كرك مثلج، 500 غ",
    description: "كرك مثلج للمقاهي: 25 غ من القاعدة تذوب في ماء ساخن ثم تُسكب على الثلج والحليب البارد. 20 كوباً من العبوة.",
    intro: [
      "الكرك المثلج يبيع طوال الصيف في الإمارات: طعم الكرك المعروف في كوب بارد.",
      "القاعدة مصنوعة للمشروبات الباردة، فتذوب بسرعة ولا تترك رواسب في قاع الكوب.",
    ],
    steps: [
      "أذب 25 غ من القاعدة في 30 مل من الماء الساخن.",
      "املأ كوب 12 أونصة بالثلج.",
      "اسكب الكرك على الثلج وأكمل بالحليب البارد.",
    ],
    faq: [...FAQ_COMMON],
    showDose: true,
  },
  "/chai-latte/chai-latte-masala-500g": {
    title: "بودرة شاي مسالا 500 غ للمقاهي في الإمارات",
    h1: "بودرة شاي مسالا، 500 غ",
    description: "شاي مسالا للمقاهي: 25 غ و150 مل ماء ساخن أو حليب، جاهز في 30 ثانية. هيل وزنجبيل وقرفة وقرنفل، 20 كوباً من العبوة.",
    intro: [
      "شاي المسالا أخف من الكرك وفيه توابل أكثر: الهيل والزنجبيل والقرفة والقرنفل.",
      "التوابل مقاسة داخل القاعدة، فالكوب يخرج بالطعم نفسه في كل وردية.",
    ],
    steps: STEPS_KARAK,
    ingredients: "سكر، حليب كامل الدسم مجفف، مبيض غير لبني (شراب الجلوكوز، دهون نباتية مهدرجة بالكامل، كازينات الصوديوم من الحليب)، بودرة شاي أسود سريع الذوبان، مستخلص طبيعي (هيل، زنجبيل، قرفة، قرنفل)، مُحلٍّ (سكرالوز E955، 0.02%). يحتوي على الحليب.",
    faq: [...FAQ_COMMON],
    showDose: true,
  },
  "/chai-latte/chai-latte-karak-no-added-sugar-500g": {
    title: "بودرة كرك بدون سكر مضاف 500 غ للمقاهي",
    h1: "بودرة كرك بدون سكر مضاف، 500 غ",
    description: "كرك بدون سكر مضاف للمقاهي في الإمارات: طعم الكرك بالهيل والحليب لمن يتجنب السكر. عينات مجانية، صُنعت في الإمارات.",
    intro: [
      "طعم الكرك نفسه بالشاي والحليب والهيل، بدون سكر مضاف، للضيوف الذين يتجنبون السكر.",
      "اطلب عينة مجانية مع جرعة التحضير لمقهاك.",
    ],
    steps: [],
    faq: [...FAQ_COMMON],
    showDose: false,
  },
  "/chai-latte/chai-latte-masala-no-added-sugar-500g": {
    title: "بودرة شاي مسالا بدون سكر مضاف 500 غ للمقاهي",
    h1: "بودرة شاي مسالا بدون سكر مضاف، 500 غ",
    description: "شاي مسالا بدون سكر مضاف للمقاهي في الإمارات: هيل وزنجبيل وقرفة وقرنفل بدون سكر مضاف. عينات مجانية.",
    intro: [
      "شاي المسالا بتوابله الكاملة، بدون سكر مضاف.",
      "اطلب عينة مجانية مع جرعة التحضير لمقهاك.",
    ],
    steps: [],
    faq: [...FAQ_COMMON],
    showDose: false,
  },
};

/**
 * The list also lives in src/data/arabic-sku-routes.json, so the deploy audits (plain .mjs)
 * count the same pages. A route here and not there, or the other way round, fails the build.
 */
export const AR_SKU_ROUTES: readonly string[] = arabicSkuRoutes;
const missing = AR_SKU_ROUTES.filter((route) => !AR_SKU[route]).concat(Object.keys(AR_SKU).filter((route) => !AR_SKU_ROUTES.includes(route)));
if (missing.length) throw new Error(`src/data/arabic-sku-routes.json and AR_SKU differ: ${missing.join(", ")}`);
