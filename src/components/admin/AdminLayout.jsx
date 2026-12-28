import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { FaBullhorn, FaEnvelope, FaSignOutAlt } from "react-icons/fa";
import { useAdminAuth } from "../../context/useAdminAuth";
import {
  AdminApiError,
  getAdminErrorMessage,
  getAdminUnreadContactMessageCount,
} from "../../services/adminApi";

const AdminLayout = () => {
  const { admin, logout, refreshSession } = useAdminAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(null);
  const [unreadCountError, setUnreadCountError] = useState(null);

  const refreshUnreadCount = useCallback(async () => {
    setUnreadCountError(null);
    try {
      setUnreadCount(await getAdminUnreadContactMessageCount());
    } catch (error) {
      setUnreadCountError(getAdminErrorMessage(error));
      if (error instanceof AdminApiError && error.status === 401) {
        void refreshSession();
      }
    }
  }, [refreshSession]);

  useEffect(() => {
    void refreshUnreadCount();
    const intervalId = window.setInterval(() => {
      void refreshUnreadCount();
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, [refreshUnreadCount]);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      setLogoutError(getAdminErrorMessage(error));
    }
  };

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <div className="admin-brand">
          <span className="admin-brand__mark" aria-hidden="true">M</span>
          <div>
            <strong>MiniLemon Studio</strong>
            <span>Admin</span>
          </div>
        </div>
        <div className="admin-account">
          <span>{admin?.name}</span>
          <button
            type="button"
            className="admin-button admin-button--quiet"
            onClick={handleLogout}
          >
            <FaSignOutAlt aria-hidden="true" />
            Keluar
          </button>
        </div>
      </header>

      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Navigasi admin">
          <p className="admin-sidebar__label">Manajemen</p>
          <NavLink
            to="/admin/advertisements"
            className={({ isActive }) =>
              `admin-sidebar__link${isActive ? " is-active" : ""}`
            }
          >
            <FaBullhorn aria-hidden="true" />
            Advertisement
          </NavLink>
          <NavLink
            to="/admin/contact-messages"
            className={({ isActive }) =>
              `admin-sidebar__link${isActive ? " is-active" : ""}`
            }
            aria-label={`Pesan Kontak${unreadCount === null ? "" : `, ${unreadCount} belum dibaca`}`}
          >
            <FaEnvelope aria-hidden="true" />
            Pesan Kontak
            {unreadCount !== null && (
              <span className="admin-sidebar__badge">{unreadCount}</span>
            )}
          </NavLink>
        </aside>

        <main className="admin-content">
          {logoutError && (
            <p className="admin-alert admin-alert--error" role="alert">
              Gagal keluar: {logoutError}
            </p>
          )}
          {unreadCountError && (
            <p className="admin-alert admin-alert--error" role="alert">
              Gagal memuat jumlah pesan belum dibaca: {unreadCountError}
            </p>
          )}
          <Outlet context={{ refreshUnreadCount }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
