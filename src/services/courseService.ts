
import api from "./api";
import type { Course, CourseRequest } from "../types/Course";

const courseService = {
  // Create course for a user
  create: async (
    userId: string,
    course: CourseRequest
  ): Promise<Course> => {
    const response = await api.post<Course>(
      `/users/${userId}/courses`,
      course
    );
    return response.data;
  },

  // Get all courses belonging to a user
  getByUserId: async (userId: string): Promise<Course[]> => {
    const response = await api.get<Course[]>(
      `/users/${userId}/courses`
    );
    return response.data;
  },

  // Get one course by ID
  getById: async (id: number): Promise<Course> => {
    const response = await api.get<Course>(`/courses/${id}`);
    return response.data;
  },

  // Update course
  update: async (
    id: number,
    course: CourseRequest
  ): Promise<Course> => {
    const response = await api.put<Course>(
      `/courses/${id}`,
      course
    );
    return response.data;
  },

  // Delete course
  delete: async (id: number): Promise<void> => {
    await api.delete(`/courses/${id}`);
  },
};

export default courseService;
