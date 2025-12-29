// src/types/userTypes.ts

import type { ReactNode } from "react";

// What we get from backend 
export interface User {
  total_pending_calls: number;
  total_completed_calls: ReactNode;
  total_assigned_leads: ReactNode;
  created_at: string | number | Date;
  id: number;
  username: string;
  email: string;
  role_id: number;
  role: string;
  status: string;
  is_active: boolean | any;
  callsMade?: number;
  followUpsPending?: number;
  leadsAssigned?: number;
}

// For creating new user
export interface CreateUserPayload {
  username: string;
  email: string;
  password: string;
  role: string;
}

// For updating existing user
export interface UpdateUserPayload {
  username?: string;
  email?: string;
  password?: string;
  role?: string;
  is_active?: boolean;
}
