import React from "react";
import {
  Navbar,
  Container,
  Button,
  Nav,
} from "react-bootstrap";
import { Link, NavLink, useLocation } from "react-router-dom";
import styles from "./Layout.module.css";
import logo from "../assets/images/telefleet-logo.jpg";
import {
  FaList,
  FaHistory,
  FaChartLine,
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import UserDropdown from "./UserDropdown";

interface NavbarProps {
  role: "admin" | "supervisor" | "telecaller";
  toggleSidebar: () => void;
  isSidebarEnabled: boolean;
  username?: string;
  unreadNotifications?: number;
}

const TELECALLER_NAV_LINKS = [
  { to: "/telecaller/dashboard", label: "Dashboard", icon: <MdDashboard /> },
  { to: "/telecaller/leads", label: "My Leads", icon: <FaList /> },
  { to: "/telecaller/callhistory", label: "Call History", icon: <FaHistory /> },
  { to: "/telecaller/reports", label: "Daily Reports", icon: <FaChartLine /> },
];

const NavbarComponent: React.FC<NavbarProps> = ({
  role,
  toggleSidebar,
  isSidebarEnabled,
}) => {
  const location = useLocation();
  const [expanded, setExpanded] = React.useState(false);

  // Don't render navbar for admin and supervisor
  if (role !== "telecaller") {
    return null;
  }

  return (
    <Navbar
      expand="lg"
      sticky="top"
      expanded={expanded}
      onToggle={() => setExpanded(!expanded)}
      className={`${styles.navbarCustom} ${styles.telecallerNavbar}`}
    >
      <Container fluid className={styles.navbarContainer}>
        {/* Sidebar toggle for mobile */}
        {isSidebarEnabled && (
          <Button
            variant=""
            className={`${styles.sidebarToggleBtn} d-lg-none`}
            onClick={toggleSidebar}
          >
            <span className={styles.menuIcon}></span>
          </Button>
        )}

        {/* Brand */}
        <Navbar.Brand
          as={Link}
          to={`/${role}/dashboard`}
          className={styles.navbarBrand}
        >
          <img
            src={logo}
            width={35}
            height={35}
            alt="Telefleet Logo"
            className={styles.navbarLogo}
          />
          <span className={styles.brandName}>
            TeleFleet
          </span>
        </Navbar.Brand>
        
        {!isSidebarEnabled && (
          <Navbar.Toggle
            aria-controls="telecaller-navbar"
            className={`${styles.smallToggleBtn} bg-white border-0 shadow-sm fw-bold`}
          />
        )}

        {/* Nav links & user section */}
        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav className={styles.navContainer}>
            {role === "telecaller" &&
              TELECALLER_NAV_LINKS.map(({ to, label, icon }) => (
                <Nav.Link
                  as={NavLink}
                  key={to}
                  to={to}
                  className={`${styles.navLink} ${
                    location.pathname.startsWith(to) ? styles.activeNavLink : ""
                  }`}
                  onClick={() => setExpanded(false)} 
                >
                  {icon && <span className={styles.navIcon}>{icon}</span>}
                  {label}
                </Nav.Link>
              ))}
            
            <UserDropdown role={role} />
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavbarComponent;