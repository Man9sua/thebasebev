import { Exo_2 } from "next/font/google";

// Exo 2 with the Cyrillic files first: Mongolian uses letters of the extended Cyrillic set (ө, ү).
const exo = Exo_2({ subsets: ["cyrillic", "cyrillic-ext", "latin"], display: "swap", variable: "--tbb-font-exo" });

export default function MongolianLayout({ children }: { children: React.ReactNode }) {
  return <div className={exo.variable}>{children}</div>;
}
