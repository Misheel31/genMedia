import { SpeedInsights } from "@vercel/speed-insights/react";
import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

// import Footer from "./components/Footer";
import "./App.css";
import About from "./components/About";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Academy from "./pages/Academy";
import AcademyDetail from "./pages/AcademyDetail";
import AdminBlog from "./pages/Admin/AdminBlog";
import AdminCourses from "./pages/Admin/AdminCourses";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminPortfolio from "./pages/Admin/AdminPortfolio";
import AdminRoute from "./pages/Admin/AdminRoute";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import FeaturedPortfolio from "./pages/FeaturedPortfolio";
import Portfolio from "./pages/Portfolio";
import PortfolioDetail from "./pages/PortfolioDetail";
import SearchResults from "./pages/SearchResults";
import Services from "./pages/Services";
import Team from "./pages/Team";

function Home() {
  return (
    <>
      <Hero />
      {/* <Academy /> */}
      <FeaturedPortfolio />
    </>
  );
}

function PublicLayout() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />
        {/* SEPARATE PAGES */}
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/portfolio/:id" element={<PortfolioDetail />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/teams" element={<Team />} />
        <Route path="/academy" element={<Academy />} />
        <Route path="/academy/courses" element={<AcademyDetail />} />
        <Route path="/search" element={<SearchResults />} />
      </Routes>

      <Footer />
    </>
  );
}

function AdminLayout() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLogin />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/courses"
        element={
          <AdminRoute>
            <AdminCourses />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/portfolio"
        element={
          <AdminRoute>
            <AdminPortfolio />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/blog"
        element={
          <AdminRoute>
            <AdminBlog />
          </AdminRoute>
        }
      />
    </Routes>
  );
}

function AppContent() {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");

  return isAdminPage ? <AdminLayout /> : <PublicLayout />;
}

function App() {
  useEffect(() => {
    // Browser tab title
    document.title = "Gen Media";

    // Company favicon
    let favicon = document.querySelector("link[rel~='icon']");

    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }

    favicon.type = "image/png";
    favicon.href = "/genmedia 12345.jpg.jpeg";
  }, []);

  return (
    <BrowserRouter>
      <AppContent />
      <SpeedInsights />
    </BrowserRouter>
  );
}

export default App;
