import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AuthenticationService from "../services/AuthenticationService";
import { STORAGE_KEYS } from "../constants/storageKeys";

// Reactive authentication state (FE-03). localStorage remains the source
// of truth for the apiClient request interceptor, but every component
// that needs the current user reads it through useAuth() instead of
// snapshotting AuthenticationService.getCurrentUser() once on mount -
// so signing in or out re-renders the navbar, guards and pages
// immediately, without a full page reload.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => AuthenticationService.getCurrentUser());

  const refreshUser = useCallback(() => {
    setUser(AuthenticationService.getCurrentUser());
  }, []);

  // Keep every tab in sync: a sign-in or sign-out in another tab fires
  // a storage event here.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.USER) {
        refreshUser();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [refreshUser]);

  const signin = useCallback(
    async (username, password) => {
      const data = await AuthenticationService.signin(username, password);
      refreshUser();
      return data;
    },
    [refreshUser],
  );

  const signOut = useCallback(() => {
    AuthenticationService.signOut();
    setUser(null);
  }, []);

  const register = useCallback((username, email, password) => {
    return AuthenticationService.register(username, email, password);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      signin,
      signOut,
      register,
      refreshUser,
    }),
    [user, signin, signOut, register, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
