import { NavLink, Outlet } from "react-router-dom";
import { useGet } from "../hooks.js";

const GROUPS = [
  { title: "Home", items: [["/admin", "Overview", true]] },
  { title: "Listings", items: [["/admin/add", "Add a listing"], ["/admin/review", "Needs review", false, "review"], ["/admin/listings", "All listings"], ["/admin/verify", "Check details"]] },
  { title: "Data", items: [["/admin/data", "Data overview"], ["/admin/schools", "Schools"]] },
  { title: "Schools", items: [["/admin/sources", "Schools and crawler"]] },
  { title: "People", items: [["/admin/reports", "Problem reports", false, "reports"], ["/admin/feedback", "Feedback"], ["/admin/waitlist", "Waitlist"], ["/admin/users", "Users and admins"]] },
];

export default function AdminLayout() {
  const staging = useGet("/admin/staging");
  const reports = useGet("/admin/reports?status=open");
  const crawler = useGet("/admin/crawler");
  const counts = { review: staging.data?.staged.length ?? 0, reports: reports.data?.reports.length ?? 0 };
  return (
    <div className="admin">
      <aside className="admin-side" aria-label="Admin sections">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <div className="admin-group">{g.title}</div>
            {g.items.map(([to, label, end, key]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>
                <span>{label}</span>
                {key && counts[key] > 0 && <span className="count">{counts[key]}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
      <section className="admin-body">
        <Outlet context={{ staging, reports, crawler }} />
      </section>
    </div>
  );
}
