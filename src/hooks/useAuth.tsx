/**
 * Authentication context and hook
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import storage from '../utils/storage';
import apiService from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'volunteer' | 'organization';
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (user: User | Partial<User>) => Promise<{ success: boolean; user?: User; error?: string }>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const useProvideAuth = (): AuthContextValue => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const resetSession = useCallback(async () => {
    await Promise.all([
      storage.removeItem('token'),
      storage.removeItem('user'),
    ]);
    await apiService.removeAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const hydrateUserFromStorage = useCallback(async () => {
    try {
      setLoading(true);
      const [storedToken, storedUser] = await Promise.all([
        storage.getItem<string>('token'),
        storage.getItem<User>('user'),
      ]);

      if (!storedToken || !storedUser) {
        await resetSession();
        return;
      }

      await apiService.setAuthToken(storedToken);

      const response = await apiService.get<{ user?: Partial<User> & { _id?: string } }>('/auth/me');
      if (!response.success || !response.data || !response.data.user) {
        await resetSession();
        return;
      }

      const userData = response.data.user;
      const mergedUser: User = {
        id: userData.id || userData._id || storedUser.id,
        name: userData.name || storedUser.name,
        email: userData.email || storedUser.email,
        phone: userData.phone || storedUser.phone,
        role: storedUser.role || 'volunteer',
        avatar: storedUser.avatar,
      };

      setUser(mergedUser);
      setIsAuthenticated(true);
      await storage.setItem('user', mergedUser);
    } catch (error) {
      console.error('Error checking auth:', error);
      await resetSession();
    } finally {
      setLoading(false);
    }
  }, [resetSession]);

  useEffect(() => {
    hydrateUserFromStorage();
  }, [hydrateUserFromStorage]);

  const login = useCallback<AuthContextValue['login']>(async (email, password) => {
    try {
      const response = await apiService.post<{ token: string; user: Partial<User> & { _id?: string } }>('/auth/login', { email, password });

      if (!response.success || !response.data) {
        return { success: false, error: response.error || 'Login failed' };
      }

      const { token, user: userData } = response.data;
      const nextUser: User = {
        id: userData.id || userData._id || '',
        name: userData.name ?? '',
        email: userData.email ?? '',
        phone: userData.phone,
        role: 'volunteer',
        avatar: userData.avatar || 'https://via.placeholder.com/150',
      };

      if (!nextUser.id) {
        return { success: false, error: 'Login response did not include a user id' };
      }

      await Promise.all([
        storage.setItem('token', token),
        storage.setItem('user', nextUser),
      ]);
      await apiService.setAuthToken(token);

      setUser(nextUser);
      setIsAuthenticated(true);

      return { success: true, user: nextUser };
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: error?.message || 'Failed to login' };
    }
  }, []);

  const logout = useCallback<AuthContextValue['logout']>(async () => {
    try {
      await resetSession();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [resetSession]);

  const updateUser = useCallback<AuthContextValue['updateUser']>(async (partialUser) => {
    try {
      const nextUser: User | null = user
        ? { ...user, ...partialUser }
        : (typeof partialUser === 'object' && partialUser !== null && 'id' in partialUser
            ? {
                id: (partialUser as User).id,
                name: (partialUser as User).name ?? '',
                email: (partialUser as User).email ?? '',
                phone: partialUser.phone,
                avatar: partialUser.avatar,
                role: (partialUser as User).role ?? 'volunteer',
              }
            : null);

      if (!nextUser) {
        return { success: false, error: 'User information is required' };
      }

      if (!nextUser.id) {
        return { success: false, error: 'User id is required' };
      }

      setUser(nextUser);
      setIsAuthenticated(true);
      await storage.setItem('user', nextUser);

      return { success: true, user: nextUser };
    } catch (error) {
      console.error('Update user error:', error);
      return { success: false, error: 'Failed to update user' };
    }
  }, [user]);

  const contextValue = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    refreshSession: hydrateUserFromStorage,
  }), [user, loading, isAuthenticated, login, logout, updateUser, hydrateUserFromStorage]);

  return contextValue;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const value = useProvideAuth();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


