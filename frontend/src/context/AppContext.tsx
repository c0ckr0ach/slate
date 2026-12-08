import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types";

interface AppContextValue {
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;
}
const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("slate-user");
    if (!stored) return null;
    try {
      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem("slate-user");
      return null;
    }
  });

  const signIn = (nextUser: User) => {
    localStorage.setItem("slate-user", JSON.stringify(nextUser));
    setUser(nextUser);
  };
  const signOut = () => {
    localStorage.removeItem("slate-user");
    setUser(null);
  };
  const value = useMemo(() => ({ user, signIn, signOut }), [user]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
}
