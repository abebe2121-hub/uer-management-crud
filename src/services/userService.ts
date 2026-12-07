
import api from "./api";
import type { User, UserRequest } from "../types/User";

const userService = {
  // Get all users
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>("/users");
    return response.data;
  },

  // Get one user by ID
  getById: async (id: string): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  // Create user
  create: async (user: UserRequest): Promise<User> => {
    const response = await api.post<User>("/users", user);
    return response.data;
  },

  // Update user
  update: async (
    id: string,
    user: UserRequest
  ): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, user);
    return response.data;
  },

  // Delete user
  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};

export default userService;
