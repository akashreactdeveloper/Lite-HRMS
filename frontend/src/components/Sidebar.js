import React from "react";
import { NavLink } from "react-router-dom";
import { FiGrid, FiUsers, FiCalendar } from "react-icons/fi";
import "./Sidebar.css";

const navItems = [
  { path: "/", icon: <FiGrid />, label: "Dashboard" },
  { path: "/employees", icon: <FiUsers />, label: "Employees" },
  { path: "/attendance", icon: <FiCalendar />, label: "Attendance" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>HRMS Lite</h1>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
