import React, { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import styles from "./Layout.module.css";
import logo from '../assets/images/telefleet-logo.jpg';
import { 
  FaTachometerAlt, FaUsers, FaPhoneAlt, FaChartBar, FaRegListAlt,
  FaBars, FaTimes
} from "react-icons/fa";
import UserDropdown from "./UserDropdown";

interface SidebarProps {
  role: "admin" | "supervisor";
  onLinkClick: () => void;
  className?: string;
  toggleSidebar?: () => void;
}

const ROLE_SIDEBAR_LINKS = {
  admin: [
    { to: "/admin/dashboard", label: "Dashboard", icon: <FaTachometerAlt fontSize={18} /> },
    { to: "/admin/userview", label: "User Management", icon: <FaUsers fontSize={18} /> },
    { to: "/admin/leads", label: "Lead Management", icon: <FaRegListAlt fontSize={18} /> },
    { to: "/admin/call", label: "Call Management", icon: <FaPhoneAlt fontSize={18} /> },
    { to: "/admin/reports", label: "Reports & Analytics", icon: <FaChartBar fontSize={18} /> }
  ],
  supervisor: [
    { to: "/supervisor/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
     { to: "/supervisor/leads", label: "Lead Management", icon: <FaRegListAlt fontSize={18} /> },
    { to: "/supervisor/call", label: "Call Management", icon: <FaPhoneAlt /> },
    { to: "/supervisor/reports", label: "Reports", icon: <FaChartBar /> },
  ],
};

const Sidebar: React.FC<SidebarProps> = ({ role, onLinkClick, className, toggleSidebar }) => {
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(target) &&
        window.innerWidth < 992 &&
        !target.closest(`.${styles.sidebarToggleBtn}`)
      ) {
        onLinkClick();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onLinkClick]);

  return (
    <>
      {/* Mobile Navbar for Admin/Supervisor */}
      <div className={`${styles.mobileNavbar} d-lg-none`}>
        <div className={styles.mobileNavbarContent}>
          <button 
            className={styles.sidebarToggleBtn}
            onClick={toggleSidebar}
          >
            <FaBars />
          </button>
          <div className={styles.mobileBrand}>
            <img
              src={logo}
              alt="Telefleet Logo"
              className={styles.mobileLogo}
            />
            <span>TeleFleet </span>
          </div>
        </div>
      </div>

      <nav
        ref={sidebarRef}
        className={`${styles.sidebar} ${className || ""}`}
        aria-label={`${role} sidebar navigation`}
      >
        {/* === CLOSE BUTTON FOR MOBILE === */}
        <button 
          className={styles.sidebarCloseBtn}
          onClick={onLinkClick}
        >
          <FaTimes />
        </button>

        {/* === BRAND HEADER === */}
        <div className={styles.sidebarHeader}>
          <img
            src={logo}
            alt="Telefleet Logo"
            className={styles.logo}
          />
          <span className={styles.appName}>TeleFleet </span>
        </div>

        {/* === LINKS === */}
        <div className={styles.sidebarTopLinks} role="menu">
          {ROLE_SIDEBAR_LINKS[role].map(({ to, label, icon }) => {
            const isActive =
              location.pathname.startsWith(to) &&
              (to === `/${role}` ||
                location.pathname === to ||
                location.pathname.startsWith(`${to}/`));

            return (
              <NavLink
                key={to}
                to={to}
                className={
                  isActive
                    ? `${styles.sidebarLink} ${styles.sidebarLinkActive}`
                    : styles.sidebarLink
                }
                onClick={onLinkClick}
                end={to === `/${role}/dashboard`}
              >
                {icon && <span className={styles.icon}>{icon}</span>}
                <span className={styles.label}>{label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* === USER DROPDOWN IN SIDEBAR === */}
        <div className={styles.sidebarFooter}>
          <UserDropdown role={role} onAction={onLinkClick} />
        </div>
      </nav>
    </>
  );
};

export default Sidebar;