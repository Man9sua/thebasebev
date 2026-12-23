import { Exo_2 } from "next/font/google";

// The same Exo 2 with the Cyrillic file loaded first and shown as soon as it arrives.
const exo = Exo_2({ subsets: ["cyrillic", "latin"], display: "swap", variable: "--tbb-font-exo" });

export default function RussianLayout({ children }: { children: React.ReactNode }) {
  return <div className={exo.variable}>{children}</div>;
}
