import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { UserRole, UserSummary } from "@shared/api";
import { ApiRequestError, api } from "@/lib/api";

type AuthContextValue = {
  user: UserSummary | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<UserSummary>;
  register: (displayName: string, email: string, password: string) => Promise<UserSummary>;
  logout: () => Promise<void>;
  canAccess: (roles: UserRole[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    try {
      const current = await api.me();
      setUser(current.user);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        try {
          const refreshed = await api.refresh();
          setUser(refreshed.user);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void restoreSession(); }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(async (displayName: string, email: string, password: string) => {
    const result = await api.register(displayName, email, password);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.logout(); } finally { setUser(null); }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, canAccess: (roles) => Boolean(user && roles.includes(user.role)) }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
