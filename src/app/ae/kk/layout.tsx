import { Exo_2 } from "next/font/google";

// Exo 2 with the Cyrillic files first: Kazakh uses letters of the extended Cyrillic set (ә, ғ, қ, ң, ө, ұ, ү, һ, і).
const exo = Exo_2({ subsets: ["cyrillic", "cyrillic-ext", "latin"], display: "swap", variable: "--tbb-font-exo" });

export default function KazakhLayout({ children }: { children: React.ReactNode }) {
  return <div className={exo.variable}>{children}</div>;
}
