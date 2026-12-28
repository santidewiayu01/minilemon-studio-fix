import { useCallback, useEffect, useState } from "react";
import {
  AdminApiError,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from "../services/adminApi";
import { AdminAuthContext } from "./useAdminAuth";

const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    try {
      setAdmin(await getCurrentAdmin());
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        setAdmin(null);
      } else {
        setAdmin(null);
        setAuthError(error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = async (credentials) => {
    setAuthError(null);
    const authenticatedAdmin = await loginAdmin(credentials);
    setAdmin(authenticatedAdmin);
    return authenticatedAdmin;
  };

  const logout = async () => {
    await logoutAdmin();
    setAdmin(null);
    setAuthError(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        authError,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export default AdminAuthProvider;
