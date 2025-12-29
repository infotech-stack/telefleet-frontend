// src/services/userService.ts
import api from './headerApi'; // use the centralized axios instance with interceptor
import type { CreateUserPayload, UpdateUserPayload } from '../types/userTypes';

// Create user
export const createUser = async (userData: CreateUserPayload) => {
  const response = await api.post('/users', userData);
  return response.data;
};

// Get all users
export const getAllUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

// Get user by ID
export const getUserById = async (userId: number | string) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

// Delete user (soft delete)
export const deleteUser = async (userId: number | string) => {
  const response = await api.delete(`/users/${userId}`);
  return response.data;
};

// Update user by ID
export const updateUser = async (userId: number, updatedData: UpdateUserPayload) => {
  const response = await api.put(`/users/${userId}`, updatedData);
  return response.data;
};

