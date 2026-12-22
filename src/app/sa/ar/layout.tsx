import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { ArabicDocumentLanguage } from "@/components/arabic/ArabicDocumentLanguage";

/**
 * The Arabic section's own font.
 *
 * Exo, which the rest of the site uses, has no Arabic glyphs: every letter
 * here would fall back to whatever the device happens to ship, and the page
 * would look different on an iPhone, a Samsung and a Windows laptop. One face
 * loaded for this section keeps it one design.
 */
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--tbb-font-arabic",
});

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={arabic.variable}>
      <ArabicDocumentLanguage />
      {children}
    </div>
  );
}
