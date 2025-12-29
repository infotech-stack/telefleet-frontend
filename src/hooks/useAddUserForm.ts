import { useEffect, useState, type JSX } from "react";
import { createUser, updateUser } from "../services/userService";
import type { CreateUserPayload, UpdateUserPayload, User } from "../types/userTypes";
import type { Role } from "../types/roleTypes";
import LookupService from "../services/lookupService";

interface RoleWithIcon extends Role {
  description?: string;
  icon?: JSX.Element;
}

export const useAddUserForm = (
  roleIcons: Record<string, JSX.Element>,
  onUserAdded: (user: User) => void,
  existingUser?: User | null
) => {
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [availableRoles, setAvailableRoles] = useState<RoleWithIcon[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    username: existingUser?.username || "",
    email: existingUser?.email || "",
    password: "",
    confirmPassword: "",
  });
  const [isEditMode] = useState(!!existingUser);
  const [validated, setValidated] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

useEffect(() => {
  const initRoles = async () => {
    try {
      // ✅ Get roles only via LUTService
      const parsedRoles = await LookupService.getRoles();

      // Map roles → add icons
      const rolesWithIcons: RoleWithIcon[] = parsedRoles.map((role) => ({
        ...role, // keeps id + name
        icon: roleIcons[role.name.toLowerCase()],
      }));

      setAvailableRoles(rolesWithIcons);

      // Default role → first one
      setCurrentUserRole(rolesWithIcons[0]?.name.toLowerCase() || null);

      // If editing existing user → keep their role
      if (existingUser?.role_id) {
        setSelectedRoleId(existingUser.role_id);

        // Make sure currentUserRole matches
        const matched = rolesWithIcons.find(r => r.id === existingUser.role_id);
        if (matched) {
          setCurrentUserRole(matched.name.toLowerCase());
        }
      }
    } catch (e) {
      console.error("Failed to load roles from LUTService", e);
      setAvailableRoles([]);
      setCurrentUserRole(null);
    }
  };

  initRoles();
}, [roleIcons, existingUser]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidated(true);
    setSuccess(false);

    const form = e.currentTarget;
    if (!form.checkValidity() || !selectedRoleId) {
      e.stopPropagation();
      return;
    }

    // Validate passwords for create mode or if password was changed in edit mode
    const isPasswordRequired = !isEditMode || !!formData.password;
    if (isPasswordRequired && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const selectedRole = availableRoles.find((r) => r.id === selectedRoleId);
      if (!selectedRole) throw new Error("Invalid role");

      let result;

      if (isEditMode && existingUser?.id) {
        // Prepare dynamic payload for update
        const updatePayload: UpdateUserPayload = {};

        if (formData.username !== existingUser.username) {
          updatePayload.username = formData.username;
        }

        if (formData.email !== existingUser.email) {
          updatePayload.email = formData.email;
        }

        if (formData.password) {
          updatePayload.password = formData.password;
        }

        updatePayload.role = selectedRole.name.toLowerCase(); // Always include role

        result = await updateUser(existingUser.id, updatePayload);
      } else {
        // Payload for creating new user (everything required)
        const createPayload: CreateUserPayload = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: selectedRole.name.toLowerCase(),
        };
        result = await createUser(createPayload);
      }

      setSuccess(true);
      
      // Create a complete User object with all required properties
      const user: User = {
        id: result.data.id || existingUser?.id || 0,
        username: formData.username,
        email: formData.email,
        role_id: selectedRoleId,
        role: selectedRole.name,
        status: existingUser?.status || "active", // Provide default value
        is_active: existingUser?.is_active ?? true, // Provide default value
        total_pending_calls: existingUser?.total_pending_calls ?? 0, // Provide default value
        total_completed_calls: existingUser?.total_completed_calls ?? 0, // Provide default value
        total_assigned_leads: existingUser?.total_assigned_leads ?? 0, // Provide default value
        created_at: existingUser?.created_at || new Date().toISOString(), // Provide default value
      };

      onUserAdded(user);
    } catch (error: any) {
      console.error("Operation failed:", error);
      alert(
        error?.response?.data?.error ||
        `An error occurred while ${isEditMode ? "updating" : "creating"} the user. Please try again.`
      );
    } finally {
      setIsLoading(false);
      setValidated(false);
    }
  };

  return {
    currentUserRole,
    availableRoles,
    selectedRoleId,
    setSelectedRoleId,
    formData,
    handleChange,
    handleSubmit,
    validated,
    success,
    isLoading,
    isEditMode,
  };
};