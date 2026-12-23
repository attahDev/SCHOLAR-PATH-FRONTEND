import { useState } from "react";
import { Navigate, NavLink, Route, Routes, Link } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { useFeatures } from "./features.jsx";
import { Loading } from "./components/ui.jsx";
import Auth from "./pages/Auth.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Search from "./pages/Search.jsx";
import OpportunityDetail from "./pages/OpportunityDetail.jsx";
import Saved from "./pages/Saved.jsx";
import Applications from "./pages/Applications.jsx";
import Compare from "./pages/Compare.jsx";
import GpaCalculator from "./pages/GpaCalculator.jsx";
import Profile from "./pages/Profile.jsx";
import Notifications from "./pages/Notifications.jsx";
import Billing from "./pages/Billing.jsx";
import Admin from "./pages/Admin.jsx";
import Forgot from "./pages/Forgot.jsx";
import Reset from "./pages/Reset.jsx";
import Verify from "./pages/Verify.jsx";
import Landing from "./pages/Landing.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import Feedback from "./pages/Feedback.jsx";
import WaitlistAdmin from "./pages/WaitlistAdmin.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminSources from "./pages/AdminSources.jsx";
import FeedbackInbox from "./pages/FeedbackInbox.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import AdminAdd from "./pages/AdminAdd.jsx";
import AdminReview from "./pages/AdminReview.jsx";
import AdminListings from "./pages/AdminListings.jsx";
import AdminReports from "./pages/AdminReports.jsx";
import AdminData from "./pages/AdminData.jsx";
import AdminSchools from "./pages/AdminSchools.jsx";
import AdminSchool from "./pages/AdminSchool.jsx";
import AdminListing from "./pages/AdminListing.jsx";
import PublicShell from "./components/PublicShell.jsx";
import Footer from "./components/Footer.jsx";

const NAV = [["/", "For you"], ["/search", "Programs & scholarships"], ["/saved", "Wishlist"], ["/applications", "Applications"], ["/gpa", "GPA calculator"], ["/profile", "Profile"], ["/notifications", "Alerts"]];

const TABS = [["/", "🎯", "For you"], ["/search", "🔎", "Search"], ["/saved", "♥", "Wishlist"], ["/applications", "📝", "Apply"], ["/profile", "👤", "Profile"]];

function Shell({ children }) {
  const { me, signOut } = useAuth();
  const feat = useFeatures();
  const [open, setOpen] = useState(false);
  const plan = feat.beta ? <span className="badge neutral">Beta</span>
    : feat.billing ? <Link to="/billing" className="badge neutral" style={{ textDecoration: "none" }}>{me?.plan?.startsWith("premium") ? "Premium" : "Free"}</Link> : null;
  return (
    <>
      <header className="bar">
        <Link to="/" className="logo"><span className="mark">S</span>ScholarPath</Link>
        <button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>{NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>)}
          {me?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}</nav>
        {plan}
        <button onClick={signOut}>Sign out</button>
      </header>
      <main>{children}</main>
      <Footer />
      <nav className="tabbar">{TABS.map(([to, ic, label]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}><span>{ic}</span>{label}</NavLink>)}</nav>
    </>
  );
}

export default function App() {
  const { me, ready } = useAuth();
  const feat = useFeatures();
  if (!ready || !feat.ready) return <main><Loading /></main>;
  if (!me) return (
    <PublicShell>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </PublicShell>
  );
  return (
    <Shell>
      <Routes>
        <Route path="/" element={me.onboardingComplete ? <Dashboard /> : <Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/search" element={<Search />} />
        <Route path="/opportunity/:id" element={<OpportunityDetail />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/gpa" element={<GpaCalculator />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/billing" element={feat.billing ? <Billing /> : <Navigate to="/" />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/admin" element={me.role === "admin" ? <AdminLayout /> : <Navigate to="/" />}>
          <Route index element={<Admin />} />
          <Route path="add" element={<AdminAdd />} />
          <Route path="review" element={<AdminReview />} />
          <Route path="listings" element={<AdminListings />} />
          <Route path="listings/:id" element={<AdminListing />} />
          <Route path="data" element={<AdminData />} />
          <Route path="schools" element={<AdminSchools />} />
          <Route path="schools/:id" element={<AdminSchool />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="verify" element={<Verify />} />
          <Route path="waitlist" element={<WaitlistAdmin />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="sources" element={<AdminSources />} />
          <Route path="feedback" element={<FeedbackInbox />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Shell>
  );
}
