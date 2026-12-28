import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/useAdminAuth";
import {
  getAdminErrorMessage,
  hasAdvertisementAccess,
} from "../../services/adminApi";
import "./Admin.css";

const AdminLoginPage = () => {
  const { admin, loading, login } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!loading && hasAdvertisementAccess(admin)) {
      navigate("/admin/advertisements", { replace: true });
    }
  }, [admin, loading, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const authenticatedAdmin = await login(credentials);
      if (!hasAdvertisementAccess(authenticatedAdmin)) {
        setError("Akun ini tidak memiliki akses untuk mengelola Advertisement.");
        return;
      }

      const destination =
        location.state?.from?.pathname ?? "/admin/advertisements";
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(getAdminErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login">
      <section className="admin-login__card" aria-labelledby="admin-login-title">
        <div className="admin-login__brand">
          <span className="admin-brand__mark" aria-hidden="true">M</span>
          <span>MiniLemon Studio</span>
        </div>
        <p className="admin-eyebrow">Area Admin</p>
        <h1 id="admin-login-title">Masuk untuk mengelola iklan</h1>
        <p className="admin-login__description">
          Gunakan akun admin yang sudah terdaftar pada backend.
        </p>

        {error && (
          <p className="admin-alert admin-alert--error" role="alert">
            {error}
          </p>
        )}

        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={credentials.email}
              onChange={(event) =>
                setCredentials((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={credentials.password}
              onChange={(event) =>
                setCredentials((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
            />
          </label>
          <button
            type="submit"
            className="admin-button admin-button--primary admin-button--full"
            disabled={submitting}
          >
            {submitting ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>

        <p className="admin-login__footnote">
          Autentikasi dikelola oleh Laravel Sanctum. Kredensial tidak disimpan
          di browser.
        </p>
      </section>
    </main>
  );
};

export default AdminLoginPage;
