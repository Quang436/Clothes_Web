import React, { createContext, useState } from "react";
import type { User } from "../types";
import { TOKEN_STORAGE_KEY } from "../core/config/constant";

export interface MyContextValue {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  logout: () => void;
}

export const MyContext = createContext<MyContextValue>({
  user: null,
  loading: false,
  setUser: () => {},
  logout: () => {},
});

export const MyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading] = useState<boolean>(false);

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  };

  return (
    <MyContext.Provider value={{ user, loading, setUser, logout }}>
      {children}
    </MyContext.Provider>
  );
};

