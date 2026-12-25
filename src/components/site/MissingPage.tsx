"use client";

import { createContext, useContext, type ReactNode } from "react";

const MissingPageContext = createContext(false);

/** Wraps the 404 page, so the header and footer know there is no page behind the address. */
export function MissingPage({ children }: { children: ReactNode }) {
  return <MissingPageContext.Provider value={true}>{children}</MissingPageContext.Provider>;
}

export const useMissingPage = () => useContext(MissingPageContext);
