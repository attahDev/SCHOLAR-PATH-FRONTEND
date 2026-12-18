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
import PublicShell from "./components/PublicShell.jsx";
import Footer from "./components/Footer.jsx";

const NAV = [["/", "For you"], ["/search", "Programs & scholarships"], ["/saved", "Saved"], ["/applications", "Applications"], ["/gpa", "GPA calculator"], ["/profile", "Profile"], ["/notifications", "Alerts"]];

function Shell({ children }) {
  const { me, signOut } = useAuth();
  const feat = useFeatures();
  const [open, setOpen] = useState(false);
  const plan = feat.beta ? <span className="badge neutral">Beta</span>
    : feat.billing ? <Link to="/billing" className="badge neutral" style={{ textDecoration: "none" }}>{me?.plan?.startsWith("premium") ? "Premium" : "Free"}</Link> : null;
  return (
    <>
      <header className="bar">
        <Link to="/" className="logo">ScholarPath</Link>
        <button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>{NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>)}
          {me?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}</nav>
        {plan}
        <button onClick={signOut}>Sign out</button>
      </header>
      <main>{children}</main>
      <Footer />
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
        <Route path="/admin" element={me.role === "admin" ? <Admin /> : <Navigate to="/" />} />
        <Route path="/admin/verify" element={me.role === "admin" ? <Verify /> : <Navigate to="/" />} />
        <Route path="/admin/waitlist" element={me.role === "admin" ? <WaitlistAdmin /> : <Navigate to="/" />} />
        <Route path="/admin/users" element={me.role === "admin" ? <AdminUsers /> : <Navigate to="/" />} />
        <Route path="/admin/sources" element={me.role === "admin" ? <AdminSources /> : <Navigate to="/" />} />
        <Route path="/admin/feedback" element={me.role === "admin" ? <FeedbackInbox /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Shell>
  );
}
