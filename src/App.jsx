import { useEffect } from "react";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import AOS from "aos";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminAdvertisementsPage from "./pages/admin/AdminAdvertisementsPage";
import AdminContactMessagesPage from "./pages/admin/AdminContactMessagesPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminAuthProvider from "./context/AdminAuthContext";
import AdminRoute from "./components/admin/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import Home from "./pages/Home";
import KegiatanStudio from "./pages/KegiatanStudio";
import Company from "./pages/Company";
import AboutStudioPage from "./pages/AboutStudioPage";
import ComicLandingPage from "./pages/ComicLandingPage";
import { FooterDividerProvider } from "./context/FooterDividerContext";
import LenisProvider from "./scroll/LenisProvider";
import ScrollToTop from "./scroll/ScrollToTop";

function App() {
  const location = useLocation();

  useEffect(() => {
    AOS.init({
      duration: 700,
      once: true,
      offset: 60,
    });
  }, []);

  useEffect(() => {
    AOS.refresh();
  }, [location.pathname]);

  const isAdminRoute =
    location.pathname === "/admin" || location.pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <AdminAuthProvider>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="/admin/advertisements" replace />}
              />
              <Route
                path="advertisements"
                element={<AdminAdvertisementsPage />}
              />
              <Route
                path="contact-messages"
                element={<AdminContactMessagesPage />}
              />
            </Route>
          </Route>
          <Route
            path="/admin/*"
            element={<Navigate to="/admin/advertisements" replace />}
          />
        </Routes>
      </AdminAuthProvider>
    );
  }

  return (
    <div className="font-body">
      <LenisProvider />
      <ScrollToTop />
      <FooterDividerProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/kegiatan-studio" element={<KegiatanStudio />} />
            <Route path="/tentang" element={<Company />} />
            <Route path="/tentang-studio" element={<AboutStudioPage />} />
            <Route path="/komik" element={<ComicLandingPage />} />
          </Routes>
        </main>
        <Footer />
      </FooterDividerProvider>
    </div>
  );
}

export default App;
