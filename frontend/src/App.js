import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";

import { bootstrapAuth } from "./store/slices/authSlice";
import { fetchReferenceCatalog } from "./store/slices/propertiesSlice";
import { fetchSavedProperties } from "./store/slices/savedSlice";
import useLenis from "./hooks/useLenis";
import useReducedMotionPref from "./hooks/useReducedMotionPref";

import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import PreloaderCurtain from "./components/motion/PreloaderCurtain";
import ScrollProgressBar from "./components/motion/ScrollProgressBar";
import CustomCursor from "./components/motion/CustomCursor";
import ToastViewport from "./components/common/ToastViewport";

// Public Pages
import HomePage from "./pages/home/HomePage";
import PropertiesPage from "./pages/properties/PropertiesPage";
import PropertyDetailsPage from "./pages/property-details/PropertyDetailsPage";
import LocationsPage from "./pages/locations/LocationsPage";
import AboutPage from "./pages/about/AboutPage";
import AgentsPage from "./pages/agents/AgentsPage";
import AgentDetailsPage from "./pages/agents/AgentDetailsPage";
import ContactPage from "./pages/contact/ContactPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

// Lazy-loaded Customer & Admin Studios for lean initial bundle
const CustomerDashboardPage = lazy(() => import("./pages/dashboard/CustomerDashboardPage"));
const MyProfilePage = lazy(() => import("./pages/dashboard/MyProfilePage"));
const SavedPropertiesPage = lazy(() => import("./pages/dashboard/SavedPropertiesPage"));
const EnquiryHistoryPage = lazy(() => import("./pages/dashboard/EnquiryHistoryPage"));
const RecentlyViewedPage = lazy(() => import("./pages/dashboard/RecentlyViewedPage"));

const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage"));
const ManagePropertiesPage = lazy(() => import("./pages/admin/ManagePropertiesPage"));
const PropertyFormPage = lazy(() => import("./pages/admin/PropertyFormPage"));
const PropertyImagesPage = lazy(() => import("./pages/admin/PropertyImagesPage"));
const ManageCustomersPage = lazy(() => import("./pages/admin/ManageCustomersPage"));
const ManageAgentsPage = lazy(() => import("./pages/admin/ManageAgentsPage"));
const ManageLocationsPage = lazy(() => import("./pages/admin/ManageLocationsPage"));
const ManageEnquiriesPage = lazy(() => import("./pages/admin/ManageEnquiriesPage"));
const AdminAnalyticsPage = lazy(() => import("./pages/admin/AdminAnalyticsPage"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage"));

function PageFallback() {
  return (
    <div className="estora-container py-5" style={{ paddingTop: "8rem" }}>
      <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
        Loading workspace…
      </div>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const theme = useSelector((state) => state.ui.theme);
  const user = useSelector((state) => state.auth.user);
  const reducedMotion = useReducedMotionPref();
  const lenisRef = useLenis();

  // Synchronize document theme attributes and meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#191A18" : "#F5F1E9");
    }
  }, [theme]);

  // Initial auth & catalog bootstrap
  useEffect(() => {
    dispatch(bootstrapAuth());
    dispatch(fetchReferenceCatalog());
  }, [dispatch]);

  // Fetch user's saved shortlist when authenticated
  useEffect(() => {
    if (user) {
      dispatch(fetchSavedProperties());
    }
  }, [dispatch, user]);

  // Reset scroll smoothly on route change
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, lenisRef]);

  return (
    <>
      <PreloaderCurtain />
      <ScrollProgressBar />
      <CustomCursor />
      <ToastViewport />

      <Suspense fallback={<PageFallback />}>
        <motion.div
          key={location.pathname}
          initial={reducedMotion ? false : { opacity: 0.94 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          <Routes location={location}>
              {/* 10 Public Routes */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/properties" element={<PropertiesPage />} />
                <Route path="/properties/:slug" element={<PropertyDetailsPage />} />
                <Route path="/locations" element={<LocationsPage />} />
                <Route path="/locations/:slug" element={<LocationsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/agents" element={<AgentsPage />} />
                <Route path="/agents/:id" element={<AgentDetailsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* 5 Customer Dashboard Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout mode="customer" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CustomerDashboardPage />} />
                <Route path="profile" element={<MyProfilePage />} />
                <Route path="saved" element={<SavedPropertiesPage />} />
                <Route path="enquiries" element={<EnquiryHistoryPage />} />
                <Route path="recently-viewed" element={<RecentlyViewedPage />} />
              </Route>

              {/* 11 Admin Studio Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <DashboardLayout mode="admin" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="properties" element={<ManagePropertiesPage />} />
                <Route path="properties/new" element={<PropertyFormPage mode="create" />} />
                <Route path="properties/:id/edit" element={<PropertyFormPage mode="edit" />} />
                <Route path="properties/:id/images" element={<PropertyImagesPage />} />
                <Route path="property-images" element={<PropertyImagesPage />} />
                <Route path="customers" element={<ManageCustomersPage />} />
                <Route path="agents" element={<ManageAgentsPage />} />
                <Route path="locations" element={<ManageLocationsPage />} />
                <Route path="enquiries" element={<ManageEnquiriesPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
        </motion.div>
      </Suspense>
    </>
  );
}
