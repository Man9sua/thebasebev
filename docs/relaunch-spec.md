# Relaunch spec, thebasebev.com (Google Ads)

Source: Azamat, 13 Dec 2026. Points 1, 2, 6 and 9 are already done (PR #48, #49, #51, #54); the text of points 3, 4, 5, 7, 8 and 10 is kept here verbatim so it does not get lost.

Prices: the price list (src/data/shop-prices.json) is the only source of prices. Matcha Classic 500 g is AED 44.45 excl. VAT; AED 30.81 is Matcha Pink.

ПУНКТ 3. ГЛАВНАЯ /ae
Порядок блоков сверху вниз:
1. Hero: слайд-шоу из 4 слайдов вместо 15, автопрокрутка 6 с, свайп на мобильном. Слайды:
   - Hot drinks (chocolate, matcha, chai)
   - Cold drinks (frappe, iced tea, milkshake)
   - Syrups, sauces & toppings
   - Your own drink (R&D и private label)
   На каждом слайде фото напитка, строка "600+ flavours · 24 lines · No minimum order", кнопки "Shop ingredients" и "Ask on WhatsApp". H1 только на первом слайде: "Beverage Ingredients Manufacturer in the UAE". Первый слайд priority, остальные lazy. Пока фото напитков нет, ставь лучшие из имеющихся, без пакетов.
2. Полоса доверия: Halal, HACCP, ISO 22000, 5000+ points of sale, 26 countries. Место под логотипы клиентов (скрыто, пока нет).
3. "Shop by drink": 8 плиток 3:4 со ссылками на линейки.
4. Бестселлеры: 8 SKU с ценой и "Add to cart".
5. "Why a manufacturer": своя фабрика, лаборатория, срок от 15 дней, без минимального заказа. Стоковые фото (photo-1627309366653 и т.п.) убрать, до реальных фото блок без фото.
6. "For your business": кофейни, сети, отели, дистрибьюторы.
7. R&D и private label: 4 шага (бриф, образцы, пилотная партия, производство), кнопка "Brief our lab".
8. Рецепты: 6 карточек из /ae/recipes.
9. Шоурум: "Book a tasting in Al Quoz", пн–сб 9:00–18:00.
10. Место под отзывы (скрыто).
11. FAQ из 6 вопросов (FAQPage) и финальный блок с формой заявки.

ПУНКТ 4. МЕГА-МЕНЮ
Светлое меню по группам вместо тёмного списка из 22 строк. У каждого пункта миниатюра напитка 64 px:
- Hot drinks: Matcha, Chocolate, Chai Latte, Raf Coffee, Cream Latte, Tea
- Cold drinks: Frappe, Milkshake, Iced Tea, Cordial, Electrolyte
- Syrups, sauces & toppings: Sugar Syrup, Sauces, Toppings, Garnish, Purées, Jam & Fillings, Colour Collection
- Special: Sugar Free, Functional Add-ons, Vending, At Home
- For your business: Coffee shops, Chains, Hotels, Distributors, Private label, R&D
Плюс ссылка Recipes. Внизу меню кнопка "Ask on WhatsApp". Terms, Privacy, Sitemap убрать в футер. На мобильном аккордеон по группам, поиск сверху, кнопка WhatsApp прибита к низу. Критерий: на мобильном до любого товара максимум 3 тапа.

ПУНКТ 5. ШАБЛОН СТРАНИЦЫ ЛИНЕЙКИ (на примере /ae/matcha, применить ко всем)
1. Крошки Home / Products / Matcha, все кликабельные.
2. H1 с ключом, например "Matcha Latte Base & Pure Matcha Powder for Cafés".
3. Фото напитка 3:4, 3 пункта пользы, цена "from AED … incl. VAT", кнопки "Shop flavours" (скролл к сетке) и "Ask on WhatsApp".
4. Сетка всех вкусов линейки (уже есть).
5. "Made for service": текущие метрики.
6. "Ready for your menu": подачи с названиями напитков вместо одинакового alt "Matcha serve", каждая ведёт на рецепт, если он есть.
7. How to prepare: горячий и айс.
8. Состав, аллергены, сертификаты, место под "Spec sheet PDF".
9. Блок кастомного вкуса со ссылкой на R&D.
10. FAQ (FAQPage).
11. Связанные линейки.
У каждой линейки своё og:image (фото напитка 1200x630). Pure matcha и matcha base разделить на странице: это разные продукты с разными дозами.

ПУНКТ 7. МАГАЗИН /ae/shop
- Сетка из SKU, а не из линеек, "Add to cart" прямо в сетке.
- Фильтры: линейка, тип напитка (hot, cold, toppings, functional), фасовка.
- Товарам без цены карточка "Wholesale only — Get price" с кнопкой WhatsApp вместо пустой.
- Мета-описание: 24 линейки.
- Текст доставки один для всего сайта, из site-facts.

ПУНКТ 8. КОНВЕРСИИ
- Плавающая кнопка WhatsApp на мобильном на всех страницах (+971 52 966 0133, текст с названием страницы, SKU если есть, UTM). На страницах экспорта и дистрибьюторов номер +971 58 607 1080.
- Одна форма заявки /ae/contacts с полем "Тип запроса": заказ, образцы, R&D, private label, дистрибуция, шоурум. После неё убрать скрытые попапы Tilda, заявки должны идти через новую форму туда же, куда шли старые.
- Шоурум: запись на слот пн–сб 9:00–18:00.
- GA4 события, если ещё не все: whatsapp_click (sku, page), phone_click, generate_lead (тип запроса), tasting_booking, add_to_cart, begin_checkout, purchase (value, currency AED). Подготовить к импорту в Google Ads.

ПУНКТ 10. СКОРОСТЬ И SEO
- Уникальный title (до 60 знаков) и description (до 155) на каждой странице, один H1.
- Schema: LocalBusiness для шоурума с +971 52 966 0133 и часами, Organization с тем же номером, BreadcrumbList везде.
- Картинки: next/image, AVIF/WebP, width и height, priority только у первого экрана. PNG 640 px заменить.
- Найти, какие скрипты тормозят LCP (сейчас 4.8 с), отложить или убрать лишнее. Цель Lighthouse mobile на /ae, /ae/matcha и странице SKU: LCP < 2.5 с, CLS < 0.1.
