import React, { useState, useEffect } from "react";
import { Button, Alert, Spinner } from "react-bootstrap";
import { FaUserPlus } from "react-icons/fa";
import styles from "./UserForm.module.css";
import UserTable from "./UserTable";
import UserAddForm from "./AddUser";
import ConfirmationModal from "../../../components/ConfirmationModal";
import PaginationComponent from "../../../components/pagination";
import UserStatsCards from "./UserStatsCards";
import { getAllUsers, deleteUser } from "../../../services/userService";
import type { User } from "../../../types/userTypes";
import type { Role } from "../../../types/roleTypes";
import LookupService from "../../../services/lookupService";
import CustomModal from "../../../components/Modal";

const USERS_PER_PAGE = 10;

const UsersView: React.FC = () => {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [displayedUsers, setDisplayedUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isChecked, setIsChecked] = useState(false); // ✅ checkbox state

  const [currentView] = useState<"list" | "add" | "edit">("list");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [stats, setStats] = useState({
    total: 0,
    admins: 0,
    supervisors: 0,
    telecallers: 0
  });

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const rolesArray: Role[] = await LookupService.getRoles();
        setRoles(rolesArray);

        const { data: fetchedUsers } = await getAllUsers();

        const enrichedUsers = fetchedUsers.map((user: User) => {
          const role = rolesArray.find((r) => r.id === user.role_id);
          return { ...user, role: role?.name || "Unknown" };
        });

        setAllUsers(enrichedUsers);
        setError("");
      } catch (err) {
        console.error(err);
        setError("Failed to load users. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update displayed users
  useEffect(() => {
    const startIndex = (currentPage - 1) * USERS_PER_PAGE;
    const endIndex = startIndex + USERS_PER_PAGE;
    setDisplayedUsers(allUsers.slice(startIndex, endIndex));
  }, [allUsers, currentPage]);

  // Update stats
  useEffect(() => {
    const total = allUsers.length;
    const admins = allUsers.filter((u) => u.role?.toLowerCase() === "admin").length;
    const supervisors = allUsers.filter((u) => u.role?.toLowerCase() === "supervisor").length;
    const telecallers = allUsers.filter((u) => u.role?.toLowerCase() === "telecaller").length;
    setStats({ total, admins, supervisors, telecallers });
  }, [allUsers]);

  // Actions
const handleAddClick = () => {
  setSelectedUser(null);
  setShowAddModal(true);
};

const handleEditClick = (user: User) => {
  setSelectedUser(user);
  setShowAddModal(true);
};


  const handleDeleteClick = (userId: number) => {
    setUserToDelete(userId);
    setShowDeleteConfirm(true);
    setIsChecked(false); // reset checkbox when modal opens
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await deleteUser(userToDelete);
      const updatedUsers = allUsers.filter((u) => u.id !== userToDelete);
      setAllUsers(updatedUsers);

      if (displayedUsers.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch {
      setError("Failed to delete user. Please try again.");
    } finally {
      setShowDeleteConfirm(false);
      setUserToDelete(null);
      setIsChecked(false);
    }
  };

const onUserSaved = (savedUser: User) => {
  setAllUsers((prevUsers) => {
    const existingIndex = prevUsers.findIndex((u) => u.id === savedUser.id);
    if (existingIndex !== -1) {
      const updatedUsers = [...prevUsers];
      updatedUsers[existingIndex] = savedUser;
      return updatedUsers;
    }
    if (displayedUsers.length >= USERS_PER_PAGE) {
      const newTotalPages = Math.ceil((prevUsers.length + 1) / USERS_PER_PAGE);
      setCurrentPage(newTotalPages);
    }
    return [...prevUsers, savedUser];
  });
  setShowAddModal(false); // ✅ close modal
};


  const totalPages = Math.ceil(allUsers.length / USERS_PER_PAGE);
  const [showAddModal, setShowAddModal] = useState(false);


  return (
    <div className="p-1">
      {currentView === "list" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className={`mb-0 fw-bold ${styles.heading}`}>User Management</h3>
            <Button variant="warning" onClick={handleAddClick} className="d-flex align-items-center">
              <FaUserPlus className="me-2" />
              Add User
            </Button>
          </div>

          <UserStatsCards stats={stats} />

          {error && <Alert variant="danger">{error}</Alert>}

          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Loading users...</p>
            </div>
          ) : (
            <>
              <UserTable users={displayedUsers} roles={roles} onEdit={handleEditClick} onDelete={handleDeleteClick} />

              {allUsers.length > USERS_PER_PAGE && (
                <div className="d-flex justify-content-center mt-4">
                  <PaginationComponent
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    maxVisiblePages={5}
                  />
                </div>
              )}
            </>
          )}

          <ConfirmationModal
            show={showDeleteConfirm}
            onHide={() => setShowDeleteConfirm(false)}
            onConfirm={confirmDelete}
            title="Confirm User Deletion"
            message={
              <>
                <p>Are you sure you want to delete this user? This action cannot be undone.</p>
                <div className="form-check mt-3">
                  <input
                    type="checkbox"
                    id="reassignCheck"
                    className="form-check-input"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                  />
                  <label htmlFor="reassignCheck" className="form-check-label">
                    I confirm that all leads will be reassigned to other telecallers.
                  </label>
                </div>
              </>
            }
            confirmText="Delete User"
            confirmVariant="danger"
          />

          {/* Disable delete button if not checked */}
          {showDeleteConfirm && (
            <style>
              {`
                .modal-footer .btn-danger {
                  pointer-events: ${isChecked ? "auto" : "none"};
                  opacity: ${isChecked ? 1 : 0.5};
                }
              `}
            </style>
          )}
        </>
      )}
<CustomModal
  show={showAddModal}
  onHide={() => setShowAddModal(false)}
  title={selectedUser ? "Edit User" : "Add New User"}
  size="lg"
>
  <UserAddForm
    user={selectedUser}
    onUserAdded={onUserSaved}
    onViewUsers={() => setShowAddModal(false)}
  />
</CustomModal>

     
    </div>

  );
};

export default UsersView;
