import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { CONTACT } from "../config.js";

export default function Footer() {
  const { me } = useAuth();
  const loc = useLocation();
  return (
    <footer className="foot">
      <span>ScholarPath beta</span>
      <Link to="/privacy">Privacy</Link>
      <Link to="/terms">Terms</Link>
      {me && <Link to="/feedback" state={{ from: loc.pathname }}>Send feedback</Link>}
      {CONTACT && <a href={`mailto:${CONTACT}`}>Contact</a>}
    </footer>
  );
}
