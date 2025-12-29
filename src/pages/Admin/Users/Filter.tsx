import React from "react";
import type { User } from "../../../types/userTypes";
import type { Role } from "../../../types/roleTypes";
import { FaSearch, FaUserTag, FaToggleOn } from "react-icons/fa";
import styles from './UserForm.module.css'

interface UserFiltersProps {
  users: User[];
  roles: Role[];
  searchTerm: string;
  roleFilter: string;
  statusFilter: string;
  sortConfig: { key: keyof User; direction: "ascending" | "descending" } | null;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onSortChange: (key: keyof User) => void;
  children: (filteredAndSortedUsers: User[]) => React.ReactNode;
}

const UserFilters: React.FC<UserFiltersProps> = ({
  users,
  roles,
  searchTerm,
  roleFilter,
  statusFilter,
  sortConfig,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  children,
}) => {
  const filteredAndSortedUsers = React.useMemo(() => {
    let filtered = [...users];

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.username.toLowerCase().includes(lower) ||
          user.email.toLowerCase().includes(lower)
      );
    }

    if (roleFilter !== "all") {
      filtered = filtered.filter((u) => u.role === roleFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((u) =>
        statusFilter === "active" ? u.is_active : !u.is_active
      );
    }

    if (sortConfig) {
      const { key, direction } = sortConfig;
      filtered.sort((a, b) => {
        const valA = a[key];
        const valB = b[key];
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;

        if (typeof valA === "string" && typeof valB === "string") {
          return direction === "ascending"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        } else {
          return direction === "ascending"
            ? Number(valA) - Number(valB)
            : Number(valB) - Number(valA);
        }
      });
    }

    return filtered;
  }, [users, searchTerm, roleFilter, statusFilter, sortConfig]);

  return (
    <>
      <div className={`mb-3 ${styles.userFilterBg}`}>
        <div className="row g-3 align-items-center">
  {/* Search */}
<div className="col-12 col-md-4">
  <div className={styles.filterControl}>
    <FaSearch className={styles.filterIcon} />
    <input
      type="text"
      className={styles.filterInput}
      placeholder="Search "
      value={searchTerm}
      onChange={(e) => onSearchChange(e.target.value)}
      aria-label="Search users"
    />
  </div>
</div>

{/* Role Filter */}
<div className="col-12 col-md-4">
  <div className={styles.filterControl}>
    <FaUserTag className={styles.filterIcon} />
    <select
      className={styles.filterInput}
      value={roleFilter}
      onChange={(e) => onRoleFilterChange(e.target.value)}
      aria-label="Filter by role"
    >
      <option value="all">All Roles</option>
      {roles.map((r) => (
        <option key={r.id} value={r.name}>
          {r.name}
        </option>
      ))}
    </select>
  </div>
</div>

{/* Status Filter */}
<div className="col-12 col-md-4">
  <div className={styles.filterControl}>
    <FaToggleOn className={styles.filterIcon} />
    <select
      className={styles.filterInput}
      value={statusFilter}
      onChange={(e) => onStatusFilterChange(e.target.value)}
      aria-label="Filter by status"
    >
      <option value="all">All Status</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  </div>
</div>

        </div>
      </div>

      {children(filteredAndSortedUsers)}
    </>
  );
};

export default UserFilters;
