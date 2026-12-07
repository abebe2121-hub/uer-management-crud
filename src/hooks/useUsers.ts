
import { useCallback, useEffect, useState } from "react";
import userService from "../services/userService";
import type { User, UserRequest } from "../types/User";

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Create user
  const createUser = async (user: UserRequest) => {
    const newUser = await userService.create(user);
    setUsers((previous) => [...previous, newUser]);
    return newUser;
  };

  // Update user
  const updateUser = async (id: string, user: UserRequest) => {
    const updatedUser = await userService.update(id, user);

    setUsers((previous) =>
      previous.map((item) => (item.id === id ? updatedUser : item))
    );

    return updatedUser;
  };

  // Delete user
  const deleteUser = async (id: string) => {
    await userService.delete(id);
    setUsers((previous) => previous.filter((item) => item.id !== id));
  };

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
  };
};
