// The root layout prints <html lang="en"> for every page, and a script names the real language
// after the page loads. A crawler reads the file, not the script. So the static copy the Worker
// serves gets the language of its address: /ae/ar/... and /sa/ar/... are Arabic, /ae/ru/... Russian,
// /ae/ms/... Malay, /ae/fr/... French. Direction stays on the page wrapper (lang and dir="rtl" are already there):
// dir on the document would flip the shared header and footer too.
const LANGUAGES = new Set(["ar", "ru", "ms", "fr", "vi", "th", "ko", "ja", "kk", "ky", "uz", "tg", "mn", "tk", "az", "es", "pt", "de", "tr", "id", "tl"]);

/** "ae/ar/matcha.html" -> "ar"; an English document -> null. */
export function documentLanguage(file) {
  const [, language] = /^[a-z]{2}\/([a-z]{2})(?:\/|\.html$)/.exec(file) ?? [];
  return LANGUAGES.has(language) ? language : null;
}

/** The document with its own language on <html>. English documents come back unchanged. */
export function withDocumentLanguage(file, html) {
  const language = documentLanguage(file);
  return language ? html.replace('<html lang="en"', `<html lang="${language}"`) : html;
}
