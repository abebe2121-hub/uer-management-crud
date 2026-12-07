
import { useCallback, useEffect, useState } from "react";
import courseService from "../services/courseService";
import type { Course, CourseRequest } from "../types/Course";

export const useCourses = (userId?: string) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch courses belonging to a user
  const fetchCourses = useCallback(async () => {
    if (!userId) {
      setCourses([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await courseService.getByUserId(userId);
      setCourses(data);
    } catch (err) {
      setError("Failed to load courses. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Create course
  const createCourse = async (course: CourseRequest) => {
    if (!userId) throw new Error("User ID is required.");

    const newCourse = await courseService.create(userId, course);
    setCourses((previous) => [...previous, newCourse]);

    return newCourse;
  };

  // Update course
  const updateCourse = async (id: number, course: CourseRequest) => {
    const updatedCourse = await courseService.update(id, course);

    setCourses((previous) =>
      previous.map((item) => (item.id === id ? updatedCourse : item))
    );

    return updatedCourse;
  };

  // Delete course
  const deleteCourse = async (id: number) => {
    await courseService.delete(id);
    setCourses((previous) => previous.filter((item) => item.id !== id));
  };

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  return {
    courses,
    loading,
    error,
    fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
  };
};
