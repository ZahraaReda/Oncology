import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true, error: '' });

  const setUser = useCallback((user) => setState({ user, loading: false, error: '' }), []);

  const load = useCallback(() => {
    setState({ user: null, loading: true, error: '' });
    authApi.me()
      .then(({ user }) => setUser(user))
      .catch((error) => setState({ user: null, loading: false, error: error.message }));
  }, [setUser]);

  useEffect(() => {
    load();
    const expired = () => setUser(null);
    window.addEventListener('session-expired', expired);
    return () => window.removeEventListener('session-expired', expired);
  }, [load, setUser]);

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ ...state, setUser, logout, retry: load }}>
      {children}
    </AuthContext.Provider>
  );
}
