import React, { createContext, useCallback, useEffect, useState } from "react";
import type { User } from "../types";
import { TOKEN_STORAGE_KEY } from "../core/config/constant";
import { userService } from "../core/services/user.service";

export interface MyContextValue {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  login: (token: string, userData: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

export const MyContext = createContext<MyContextValue>({
  user: null,
  loading: true,
  setUser: () => {},
  login: () => {},
  refreshUser: async () => {},
  logout: () => {},
});

export const MyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const login = useCallback((token: string, userData: User) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(userData);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await userService.getUserInfo();
      const fetchedUser = res.data?.user ?? (res.data as unknown as User);
      setUser(fetchedUser || null);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <MyContext.Provider
      value={{ user, loading, setUser, login, refreshUser, logout }}
    >
      {children}
    </MyContext.Provider>
  );
};
