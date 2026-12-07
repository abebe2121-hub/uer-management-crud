
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  GraduationCap,
  RefreshCw,
  AlertCircle,
  Filter,
  X,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import CourseTable from "../components/courses/CourseTable";
import CourseForm from "../components/courses/CourseForm";
import CourseDetails from "../components/courses/CourseDetails";

import { useUsers } from "../hooks/useUsers";
import userService from "../services/userService";
import courseService from "../services/courseService";

import type { Course, CourseRequest } from "../types/Course";
import type { User } from "../types/User";

function CoursesPage() {
  const {
    users,
    loading: usersLoading,
    error: usersError,
  } = useUsers();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Load all courses belonging to all users
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const allUsers: User[] = await userService.getAll();

      const results = await Promise.all(
        allUsers.map((user) =>
          courseService.getByUserId(user.id)
        )
      );

      setCourses(results.flat());
    } catch (err) {
      console.error("Failed to load courses:", err);
      setError("Failed to load courses. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  // Get user name using user ID
  const getUserName = useCallback(
    (userId: string) => {
      const user = users.find((item) => item.id === userId);
      return user?.name || "Unknown User";
    },
    [users]
  );

  // Get unique course categories
  const categories = useMemo(() => {
    return Array.from(
      new Set(
        courses
          .map((course) => course.category)
          .filter((category): category is string =>
            Boolean(category?.trim())
          )
      )
    ).sort();
  }, [courses]);

  // Search and filter courses
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        course.courseName.toLowerCase().includes(search) ||
        (course.description || "").toLowerCase().includes(search) ||
        (course.category || "").toLowerCase().includes(search) ||
        getUserName(course.userId).toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        course.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [courses, searchTerm, selectedCategory, getUserName]);

  // Open create form
  const handleAddCourse = () => {
    setEditingCourse(null);
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEditCourse = (course: Course) => {
    setSelectedCourse(null);
    setIsDetailsOpen(false);

    setEditingCourse(course);
    setIsFormOpen(true);
  };

  // Open course details
  const openDetails = (course: Course) => {
    setSelectedCourse(course);
    setIsDetailsOpen(true);
  };

  // Close details modal
  const closeDetails = () => {
    setIsDetailsOpen(false);
    setSelectedCourse(null);
  };

  // Save course
  const handleSaveCourse = async (
    courseData: CourseRequest,
    userId: string
  ) => {
    try {
      if (editingCourse) {
        if (editingCourse.userId !== userId) {
          throw new Error(
            "Changing the assigned user is not supported yet."
          );
        }

        const updatedCourse = await courseService.update(
          editingCourse.id,
          courseData
        );

        setCourses((previous) =>
          previous.map((course) =>
            course.id === updatedCourse.id
              ? updatedCourse
              : course
          )
        );
      } else {
        const newCourse = await courseService.create(
          userId,
          courseData
        );

        setCourses((previous) => [...previous, newCourse]);
      }

      setIsFormOpen(false);
      setEditingCourse(null);
    } catch (err) {
      console.error("Failed to save course:", err);

      if (err instanceof Error) {
        throw err;
      }

      throw new Error("Failed to save course. Please try again.");
    }
  };

  // Delete course
  const handleDeleteCourse = async (course: Course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.courseName}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(course.id);

      await courseService.delete(course.id);

      setCourses((previous) =>
        previous.filter((item) => item.id !== course.id)
      );

      if (selectedCourse?.id === course.id) {
        closeDetails();
      }
    } catch (err) {
      console.error("Failed to delete course:", err);
      window.alert("Failed to delete course. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  // Total courses
  const totalCourses = courses.length;

  // Users who have courses
  const usersWithCourses = new Set(
    courses.map((course) => course.userId)
  ).size;

  return (
    <MainLayout>
      <div className="space-y-6">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <GraduationCap size={26} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Course Management
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage all courses assigned to your users.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void fetchCourses()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleAddCourse}
              disabled={usersLoading || users.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add Course
            </button>
          </div>
        </div>

        {/* Error Message */}
        {(error || usersError) && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />

            <div className="flex-1">
              <p className="font-semibold">
                Unable to load course information
              </p>

              <p className="mt-1 text-sm">
                {error || usersError}
              </p>

              <button
                type="button"
                onClick={() => void fetchCourses()}
                className="mt-2 text-sm font-bold underline"
              >
                Try again
              </button>
            </div>

            <button
              type="button"
              onClick={() => setError(null)}
              title="Dismiss"
              className="rounded-lg p-1 transition hover:bg-red-100"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Courses
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading ? "..." : totalCourses}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  All registered courses
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <BookOpen size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Users with Courses
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading ? "..." : usersWithCourses}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Users assigned at least one course
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <GraduationCap size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Categories
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading ? "..." : categories.length}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Different course categories
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Filter size={24} />
              </div>
            </div>
          </div>

        </div>

        {/* Search and Filter */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search course, category, description or user..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="md:w-64">
              <select
                value={selectedCategory}
                onChange={(event) =>
                  setSelectedCategory(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Course Table */}
        <div className="space-y-4">

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Courses
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Browse and manage your course records.
              </p>
            </div>

            <p className="text-sm font-medium text-slate-500">
              Showing {filteredCourses.length} of {totalCourses} courses
            </p>
          </div>

          {loading || usersLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-4 font-semibold text-slate-700">
                Loading courses...
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Please wait while we retrieve your data.
              </p>
            </div>
          ) : (
            <CourseTable
              courses={filteredCourses}
              getUserName={getUserName}
              onView={openDetails}
              onEdit={handleEditCourse}
              onDelete={handleDeleteCourse}
            />
          )}

        </div>

        {/* Deleting Status */}
        {deletingId !== null && (
          <p className="text-sm text-slate-500">
            Deleting course...
          </p>
        )}

      </div>

      {/* Create / Edit Course Modal */}
      <CourseForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCourse(null);
        }}
        onSubmit={handleSaveCourse}
        users={users}
        initialCourse={editingCourse}
      />

      {/* Course Details Modal */}
      <CourseDetails
        course={selectedCourse}
        userName={
          selectedCourse
            ? getUserName(selectedCourse.userId)
            : ""
        }
        isOpen={isDetailsOpen}
        onClose={closeDetails}
        onEdit={handleEditCourse}
      />

    </MainLayout>
  );
}

export default CoursesPage;
