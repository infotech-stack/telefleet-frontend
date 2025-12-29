import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Layout.module.css";
import { FaUser, FaSignOutAlt } from "react-icons/fa";
import ConfirmationModal from "../components/ConfirmationModal";
import AuthService from "../services/authService";

interface UserDropdownProps {
  role: "admin" | "supervisor" | "telecaller";
  onAction?: () => void;
  username?: string;
}

const UserDropdown: React.FC<UserDropdownProps> = ({ 
  role, 
  onAction 
}) => {
  const username = sessionStorage.getItem("username") || "User";
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Get initials for avatar
  const getInitials = (name: string) =>
    name
      .split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => setIsOpen(prev => !prev);

  const handleItemClick = () => {
    setIsOpen(false);
    if (onAction) onAction(); // This closes the sidebar
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // Handle logout click - close dropdown immediately and show confirmation
  const handleLogoutClick = () => {
    setIsOpen(false); // Close the dropdown immediately
    if (onAction) onAction(); // ADD THIS LINE - Close the sidebar too
    
    // Use setTimeout to ensure the dropdown closes before showing the modal
    setTimeout(() => {
      setShowConfirm(true); // Show confirmation modal
    }, 10);
  };

  // Custom toggle for admin/supervisor
  const CustomToggle = React.forwardRef<HTMLDivElement, { onClick: () => void }>(
    ({ onClick }, ref) => (
      <div
        className={styles.dropdownToggle}
        ref={ref}
        onClick={(e) => {
          e.preventDefault();
          onClick();
        }}
      >
        <div className={styles.userProfile}>
          <div className={styles.avatarCircle}>{getInitials(username)}</div>
          <div className={styles.userInfo}>
            <div className={styles.username}>{username}</div>
            <div className={styles.userRole}>{role}</div>
          </div>
        </div>
      </div>
    )
  );

  return (
    <div ref={dropdownRef}>
      {/* Admin / Supervisor */}
      {role !== "telecaller" ? (
        <div className={styles.userDropdown}>
          <CustomToggle onClick={handleToggle} />
          {isOpen && (
            <div className={styles.animatedDropdown}>
              <Link 
                to={`/${role}/profile`} 
                className={styles.dropdownItem}
                onClick={handleItemClick}
              >
                <FaUser className={styles.dropdownIcon} /> Profile
              </Link>
              <div 
                className={styles.dropdownItem} 
                onClick={handleLogoutClick} // Use the new handler
              >
                <FaSignOutAlt className={styles.dropdownIcon} /> Logout
              </div>
            </div>
          )}
        </div>
      ) : (
        // Telecaller
        <div className={styles.userSection}>
          <div className={styles.userProfile} onClick={handleToggle}>
            <div className={styles.avatarCircle}>{getInitials(username)}</div>
            <div className={styles.username}>{username}</div>
          </div>

          {isOpen && (
            <div className={styles.navbarDropdown}>
              <Link 
                to="/telecaller/profile" 
                className={styles.navbarDropdownItem}
                onClick={handleItemClick}
              >
                <FaUser /> Profile
              </Link>
              <div 
                className={styles.navbarDropdownItem} 
                onClick={handleLogoutClick} // Use the new handler
              >
                <FaSignOutAlt /> Logout
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal for ALL roles */}
      <ConfirmationModal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        onConfirm={() => {
          setShowConfirm(false);
          handleLogout();
        }}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        confirmVariant="danger"
        className={styles.confirmationModal}
      />
    </div>
  );
};

export default UserDropdown;