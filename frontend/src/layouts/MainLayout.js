import { Outlet } from "react-router-dom";
import Header from "../components/navigation/Header";
import Footer from "../components/navigation/Footer";

export default function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#main-content" className="estora-skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
