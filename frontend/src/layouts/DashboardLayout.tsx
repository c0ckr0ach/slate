import { useState } from "react";
import { BookOpen, CalendarDays, ChartNoAxesColumn, GraduationCap, LayoutDashboard, LogOut, Settings, Users, X } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Topbar from "../components/Topbar";

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useApp();
  const navigate = useNavigate();
  const navItems = user?.role === "teacher"
    ? [
      { label: "Overview", to: "/app", icon: <LayoutDashboard size={17} />, end: true },
      { label: "Courses", to: "/app/classrooms", icon: <BookOpen size={17} /> },
      { label: "Students", to: "/app/students", icon: <Users size={17} /> },
      { label: "Schedule", to: "/app/schedule", icon: <CalendarDays size={17} /> },
      { label: "Attendance", to: "/app/attendance", icon: <ChartNoAxesColumn size={17} /> },
    ]
    : [
      { label: "Overview", to: "/app", icon: <LayoutDashboard size={17} />, end: true },
      { label: "My courses", to: "/app/classrooms", icon: <BookOpen size={17} /> },
      { label: "Schedule", to: "/app/schedule", icon: <CalendarDays size={17} /> },
      { label: "Attendance", to: "/app/attendance", icon: <ChartNoAxesColumn size={17} /> },
    ];

  const leave = () => {
    signOut();
    navigate("/login");
  };
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <NavLink to="/app" className="brand-lockup" onClick={closeMenu}>
          <span className="brand-mark"><GraduationCap size={19} /></span><span>slate</span>
          <button className="icon-button close-menu" aria-label="Close menu" onClick={(event) => { event.preventDefault(); closeMenu(); }}><X size={17} /></button>
        </NavLink>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={closeMenu} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              {item.icon}{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/app/profile" onClick={closeMenu} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><Settings size={17} />Profile</NavLink>
          <button className="nav-item logout-item" onClick={leave}><LogOut size={17} />Log out</button>
        </div>
        <div className="sidebar-footer">SLATE <span>Learning, in focus.</span></div>
      </aside>
      {menuOpen && <button className="mobile-backdrop" onClick={closeMenu} aria-label="Close navigation" />}
      <div className="main-panel">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
