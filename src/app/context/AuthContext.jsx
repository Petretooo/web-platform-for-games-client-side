import { createContext, useCallback, useContext, useMemo, useState } from "react";
import AuthenticationService from "../services/AuthenticationService";

// Reactive authentication state (FE-03). The user lives only in memory
// (authSession, SEC-09) - there is no persistent storage to sync from,
// so a page reload starts signed out. Every component that needs the
// current user reads it through useAuth() instead of snapshotting
// AuthenticationService.getCurrentUser() once on mount - so signing in
// or out re-renders the navbar, guards and pages immediately, without
// a full page reload.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => AuthenticationService.getCurrentUser());

  const refreshUser = useCallback(() => {
    setUser(AuthenticationService.getCurrentUser());
  }, []);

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
