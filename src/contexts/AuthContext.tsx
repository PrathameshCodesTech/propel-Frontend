import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  getAuthToken,
  setAuthToken,
  login as apiLogin,
  logout as apiLogout,
  fetchMe,
  setCurrentOrgCode,
  getCurrentOrgCode,
} from '@/lib/api';

export interface User {
  username: string;
  org_code: string | null;
  is_staff: boolean;
  role: string | null;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, check if we have a token and fetch user info
  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (token) {
        try {
          const meData = await fetchMe();
          setUser({
            username: meData.username || '',
            org_code: meData.org_code,
            is_staff: meData.is_staff,
            role: null,
          });
          if (meData.org_code) {
            setCurrentOrgCode(meData.org_code);
          }
        } catch {
          // Token invalid, clear it
          setAuthToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    const response = await apiLogin(username, password);
    setUser({
      username: response.username,
      org_code: response.org_code,
      is_staff: response.is_staff,
      role: response.role,
    });
  };

  const logout = async () => {
    await apiLogout();
    setUser(null);
    setCurrentOrgCode(''); // Clear org code on logout
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}