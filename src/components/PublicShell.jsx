import { Link } from "react-router-dom";
import Footer from "./Footer.jsx";

export default function PublicShell({ children }) {
  return (
    <>
      <header className="bar">
        <Link to="/" className="logo"><span className="mark">S</span>ScholarPath</Link>
        <Link to="/login" className="btn">Sign in</Link>
      </header>
      <main>{children}</main>
      <Footer />
    </>
  );
}
