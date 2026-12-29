import { Exo_2 } from "next/font/google";

// Exo 2 with the Cyrillic files first: Tajik uses letters of the extended Cyrillic set (ғ, ӣ, қ, ӯ, ҳ, ҷ).
const exo = Exo_2({ subsets: ["cyrillic", "cyrillic-ext", "latin"], display: "swap", variable: "--tbb-font-exo" });

export default function TajikLayout({ children }: { children: React.ReactNode }) {
  return <div className={exo.variable}>{children}</div>;
}
