import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import api, { clearTokens, setSessionExpiredHandler } from '../services/api';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isRestoring: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isRestoring: true,
  user: null,
  login: async () => {},
  logout: async () => {}
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user, refreshToken } = response.data;
      await SecureStore.setItemAsync('jwt_token', token);
      if (refreshToken) {
        await SecureStore.setItemAsync('refresh_token', refreshToken);
      } else {
        await SecureStore.deleteItemAsync('refresh_token');
      }
      setUser(user);
      setIsAuthenticated(true);
    } catch {
      throw new Error('Identifiants invalides');
    }
  };

  const logout = async () => {
    try {
      await clearTokens();
    } catch {
      console.error('Erreur lors de la déconnexion');
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    let active = true;
    setSessionExpiredHandler(() => {
      if (active) {
        setUser(null);
        setIsAuthenticated(false);
      }
    });
    const restoreSession = async () => {
      try {
        const token = await SecureStore.getItemAsync('jwt_token');
        if (token) {
          const response = await api.get('/auth/me');
          if (active) {
            setUser(response.data.user);
            setIsAuthenticated(true);
          }
        }
      } catch {
        await clearTokens();
      } finally {
        if (active) setIsRestoring(false);
      }
    };
    restoreSession().catch(() => {
      if (active) setIsRestoring(false);
    });
    return () => {
      active = false;
      setSessionExpiredHandler();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isRestoring, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
