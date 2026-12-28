import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAdminErrorMessage, hasAdvertisementAccess } from "../../services/adminApi";
import { useAdminAuth } from "../../context/useAdminAuth";

const AdminRoute = () => {
  const { admin, loading, authError, refreshSession } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="admin-state" role="status">
        Memeriksa sesi admin...
      </main>
    );
  }

  if (authError) {
    return (
      <main className="admin-state" role="alert">
        <p>{getAdminErrorMessage(authError)}</p>
        <button className="admin-button admin-button--primary" onClick={refreshSession}>
          Coba lagi
        </button>
      </main>
    );
  }

  if (!admin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!hasAdvertisementAccess(admin)) {
    return (
      <main className="admin-state" role="alert">
        Akun ini tidak memiliki akses untuk mengelola Advertisement.
      </main>
    );
  }

  return <Outlet />;
};

export default AdminRoute;
