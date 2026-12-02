"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { createContext, useContext, useMemo, useState } from "react";

/** Lets the chat assistant know which trip the user is looking at. */
type TripContextValue = { tripContext: string | null; setTripContext: (s: string | null) => void };
const TripContext = createContext<TripContextValue>({ tripContext: null, setTripContext: () => {} });
export const useTripContext = () => useContext(TripContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const [tripContext, setTripContext] = useState<string | null>(null);
  const value = useMemo(() => ({ tripContext, setTripContext }), [tripContext]);
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <TripContext.Provider value={value}>{children}</TripContext.Provider>
      </ThemeProvider>
    </SessionProvider>
  );
}
