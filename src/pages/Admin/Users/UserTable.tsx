import React, { useState } from "react";
import { Table, Badge, Button } from "react-bootstrap";
import { FaEdit, FaTrash } from "react-icons/fa";
import styles from "./UserForm.module.css";
import UserFilters from "./Filter";
import type { User } from "../../../types/userTypes";
import type { Role } from "../../../types/roleTypes";

interface UserTableProps {
  users: User[];
  roles: Role[];
  onEdit: (user: User) => void;
  onDelete: (userId: number) => void;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  roles,
  onEdit,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("telecaller");
  const [statusFilter, setStatusFilter] = useState("active");

  const [sortConfig, setSortConfig] = useState<{
    key: keyof User;
    direction: "ascending" | "descending";
  } | null>(null);

  const handleSort = (key: keyof User) => {
    if (sortConfig?.key === key) {
      setSortConfig({
        key,
        direction:
          sortConfig.direction === "ascending" ? "descending" : "ascending",
      });
    } else {
      setSortConfig({ key, direction: "ascending" });
    }
  };

  return (
    <UserFilters
      users={users}
      roles={roles}
      searchTerm={searchTerm}
      roleFilter={roleFilter}
      statusFilter={statusFilter}
      sortConfig={sortConfig}
      onSearchChange={setSearchTerm}
      onRoleFilterChange={setRoleFilter}
      onStatusFilterChange={setStatusFilter}
      onSortChange={handleSort}
    >
      {(filteredAndSortedUsers) => (
        <div className={styles.tableHeader}>
          <Table hover responsive className={styles.usersTable}>
            <thead className={styles.tableTop}>
              <tr>
                <th
                  onClick={() => handleSort("username")}
                  className={styles.sortableHeader}
                  role="button"
                  tabIndex={0}
                >
                  Username
                </th>
                <th
                  onClick={() => handleSort("email")}
                  className={styles.sortableHeader}
                  role="button"
                  tabIndex={0}
                >
                  Email
                </th>
                <th
                  onClick={() => handleSort("role")}
                  className={styles.sortableHeader}
                  role="button"
                  tabIndex={0}
                >
                  Role
                </th>
                <th
                  onClick={() => handleSort("is_active")}
                  className={styles.sortableHeader}
                  role="button"
                  tabIndex={0}
                >
                  Status
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedUsers.length > 0 ? (
                filteredAndSortedUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="fw-semibold">{user.username}</td>
                    <td>{user.email}</td>
                    <td className="text-capitalize">
                      <span className={styles.roleBg}>{user.role}</span>
                    </td>
                    <td>
                      <Badge bg={user.is_active ? "success" : "danger"}>
                        {user.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          title="Edit User"
                          onClick={() => onEdit(user)}
                        >
                          <FaEdit />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          title="Delete User"
                          onClick={() => onDelete(user.id)}
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No users found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}
    </UserFilters>
  );
};

export default UserTable;
