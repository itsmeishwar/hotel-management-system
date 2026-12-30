import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { canAccessRole, SESSION_KEY } from '../lib/localStore';
import { useHotelData } from './HotelDataContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data, loading: dataLoading } = useHotelData();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (dataLoading) return;
    const staffId = window.localStorage.getItem(SESSION_KEY);
    const member = data?.staff.find((item) => item.id === staffId && item.active);
    setUser(member || null);
    if (!member) window.localStorage.removeItem(SESSION_KEY);
    setLoading(false);
  }, [data, dataLoading]);

  const login = useCallback((email, password) => {
    if (!data) throw new Error('Demo data is not ready.');
    if (password !== 'admin123') throw new Error('Use the demo password shown on this sign-in page.');
    const member = data.staff.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.active);
    if (!member) throw new Error('No active demo role matches that email. Choose a role below.');
    window.localStorage.setItem(SESSION_KEY, member.id);
    setUser(member);
    return member;
  }, [data]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const canAccess = useCallback((module) => canAccessRole(user?.role, module), [user]);

  return (
    <AuthContext.Provider value={{ user, loading: loading || dataLoading, login, logout, canAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
