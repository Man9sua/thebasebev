import { IBM_Plex_Sans_Arabic } from "next/font/google";

// Exo 2 has no Arabic letters. The same face as the Saudi section, loaded only here.
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--tbb-font-arabic" });

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <div className={arabic.variable}>{children}</div>;
}
