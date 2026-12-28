// Each kit's PDF is loaded only when a paid buyer downloads it.
export const MENU_KIT_FILES: Readonly<Record<string, () => Promise<string>>> = {
  "matcha-bar": async () => (await import("@/data/menu-kit-files/matcha-bar")).MATCHA_BAR_PDF,
  "ramadan-karak": async () => (await import("@/data/menu-kit-files/ramadan-karak")).RAMADAN_KARAK_PDF,
  "summer-2027": async () => (await import("@/data/menu-kit-files/summer-2027")).SUMMER_2027_PDF,
};
