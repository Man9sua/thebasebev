// Each kit's PDF is loaded only when a paid buyer downloads it.
export const MENU_KIT_FILES: Readonly<Record<string, () => Promise<string>>> = {
  "summer-2027": async () => (await import("@/data/menu-kit-files/summer-2027")).SUMMER_2027_PDF,
};
