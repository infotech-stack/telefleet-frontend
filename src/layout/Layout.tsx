import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import styles from "./Layout.module.css";
import Sidebar from "./Sidebar";
import NavbarComponent from "./Navbar";

interface LayoutProps extends React.PropsWithChildren {
  role: "admin" | "supervisor" | "telecaller";
}

const Layout: React.FC<LayoutProps> = ({ role }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isSidebarEnabled = role === "admin" || role === "supervisor";
  const showNavbar = role === "telecaller";

  // Toggle sidebar function
  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.layoutContainer}>
      {showNavbar && (
        <NavbarComponent 
          role={role} 
          toggleSidebar={toggleSidebar} 
          isSidebarEnabled={isSidebarEnabled}
        />
      )}
      
      <div 
        className={`${styles.mainContent} ${isSidebarEnabled ? styles.withSidebar : ""}`}
      >
        {isSidebarEnabled && (
          <Sidebar 
            role={role} 
            onLinkClick={closeSidebar} 
            className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
            toggleSidebar={toggleSidebar}
          />
        )}

        <main className={styles.contentArea}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;