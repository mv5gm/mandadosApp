import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ApiError, getCurrentUser, login, logout, register } from '@/services/auth';
import type { AuthResponse, AuthUser, RegisterPayload } from '@/types/auth';

const TOKEN_KEY = 'mandados_auth_token';
const USER_KEY = 'mandados_auth_user';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isReady: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signUp: (payload: RegisterPayload) => Promise<AuthResponse>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const clearSession = useCallback(async () => {
    setUser(null);
    setToken(null);
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
  }, []);

  const persistSession = useCallback(async (response: AuthResponse) => {
    setToken(response.token);
    setUser(response.user);
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEY, response.token),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(response.user)),
    ]);
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(USER_KEY),
        ]);

        if (!mounted || !storedToken) {
          return;
        }

        if (mounted) {
          setToken(storedToken);
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser) as AuthUser);
            } catch {
              await SecureStore.deleteItemAsync(USER_KEY);
            }
          }
        }

        // Validamos el token guardado sin bloquear la interfaz.
        try {
          const freshUser = await getCurrentUser(storedToken);
          if (mounted) {
            setUser(freshUser);
            await SecureStore.setItemAsync(USER_KEY, JSON.stringify(freshUser));
          }
        } catch (error) {
          if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
            await clearSession();
          }
        }
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [clearSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const response = await login(email, password);
      await persistSession(response);
      return response;
    },
    [persistSession],
  );

  const signUp = useCallback(
    async (payload: RegisterPayload) => {
      const response = await register(payload);
      await persistSession(response);
      return response;
    },
    [persistSession],
  );

  const signOut = useCallback(async () => {
    if (token) {
      try {
        await logout(token);
      } catch {
        // Cerramos la sesión local aunque el servidor no esté disponible.
      }
    }
    await clearSession();
  }, [clearSession, token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isReady,
      isAuthenticated: Boolean(token),
      signIn,
      signUp,
      signOut,
    }),
    [user, token, isReady, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
