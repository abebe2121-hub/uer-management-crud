
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  Layers3,
  Users,
  AlertCircle,
  Filter,
  X,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import CourseTable from "../components/courses/CourseTable";
import CourseForm from "../components/courses/CourseForm";
import CourseDetails from "../components/courses/CourseDetails";

import { useUsers } from "../hooks/useUsers";
import courseService from "../services/courseService";
import type { Course, CourseRequest } from "../types/Course";
import type { User } from "../types/User";

function CoursesPage() {
  const { users, loading: usersLoading, error: usersError } = useUsers();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch courses for every registered user.
  const fetchCourses = useCallback(async () => {
    try {
      setLoadingCourses(true);
      setError(null);

      const allUsers = await import("../services/userService").then(
        (module) => module.default.getAll()
      );

      const results = await Promise.all(
        allUsers.map((user: User) =>
          courseService.getByUserId(user.id)
        )
      );

      setCourses(results.flat());
    } catch (err) {
      console.error("Failed to fetch courses:", err);
      setError(
        "Unable to load courses. Please check your backend connection."
      );
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  // Categories
  const categories = useMemo(() => {
    return Array.from(
      new Set(
        courses
          .map((course) => course.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort();
  }, [courses]);

  // Search and category filter
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        course.courseName.toLowerCase().includes(searchValue) ||
        (course.description || "").toLowerCase().includes(searchValue) ||
        (course.category || "").toLowerCase().includes(searchValue) ||
        (users.find((user) => user.id === course.userId)?.name || "")
          .toLowerCase()
          .includes(searchValue);

      const matchesCategory =
        selectedCategory === "all" ||
        course.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, selectedCategory, users]);

  const getUserName = (userId: string) => {
    return (
      users.find((user) => user.id === userId)?.name || "Unknown User"
    );
  };

  // Create or update course
  const handleSaveCourse = async (
    courseData: CourseRequest,
    userId: string
  ) => {
    try {
      if (editingCourse) {
        if (editingCourse.userId === userId) {
          const updatedCourse = await courseService.update(
            editingCourse.id,
            courseData
          );

          setCourses((previous) =>
            previous.map((course) =>
              course.id === updatedCourse.id ? updatedCourse : course
            )
          );
        } else {
          // The existing API creates courses under a user and updates
          // course fields, but does not provide a move-course endpoint.
          throw new Error(
            "Changing the assigned user is not supported by the current backend API."
          );
        }
      } else {
        const newCourse = await courseService.create(userId, courseData);

        setCourses((previous) => [...previous, newCourse]);
      }

      setEditingCourse(null);
    } catch (err) {
      console.error("Failed to save course:", err);
      throw err;
    }
  };

  // Open create form
  const handleCreate = () => {
    setEditingCourse(null);
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEdit = (course: Course) => {
    setSelectedCourse(null);
    setIsDetailsOpen(false);
    setEditingCourse(course);
    setIsFormOpen(true);
  };

  // Delete course
  const handleDelete = async (course: Course) => {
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
        setSelectedCourse(null);
        setIsDetailsOpen(false);
      }
    } catch (err) {
      console.error("Failed to delete course:", err);
      window.alert("Failed to delete course. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const openDetails = (course: Course) => {
    setSelectedCourse(course);
    setIsDetailsOpen(true);
  };

  const totalAssignedUsers = useMemo(() => {
    return new Set(courses.map((course) => course.userId)).size;
  }, [courses]);

  return (
    <MainLayout>
      <div className="space-y-8 pb-10">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <BookOpen size={17} />
              Course Administration
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Courses Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create, organize, search, and manage all registered courses.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            disabled={usersLoading || users.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            Add New Course
          </button>
        </div>

        {/* Error */}
        {(error || usersError) && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">Unable to load course data</p>
              <p className="mt-1 text-sm">
                {error || usersError}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void fetchCourses()}
              className="text-sm font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <BookOpen size={24} />
              </div>
              <span className="text-xs font-semibold text-blue-600">
                All Courses
              </span>
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Total Courses
            </p>

            <h2 className="mt-1 text-3xl font-bold text-slate-900">
              {courses.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Layers3 size={24} />
              </div>
              <span className="text-xs font-semibold text-purple-600">
                Categories
              </span>
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Total Categories
            </p>

            <h2 className="mt-1 text-3xl font-bold text-slate-900">
              {categories.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Users size={24} />
              </div>
              <span className="text-xs font-semibold text-green-600">
                Assigned
              </span>
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Users with Courses
            </p>

            <h2 className="mt-1 text-3xl font-bold text-slate-900">
              {totalAssignedUsers}
            </h2>
          </div>
        </section>

        {/* Search and Filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search course, category, description or user..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-3 lg:w-64">
              <Filter size={18} className="shrink-0 text-slate-400" />

              <select
                value={selectedCategory}
                onChange={(event) =>
                  setSelectedCategory(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => void fetchCourses()}
              disabled={loadingCourses}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loadingCourses ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredCourses.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {courses.length}
              </span>{" "}
              courses
            </p>

            {(search || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear all filters
              </button>
            )}
          </div>
        </section>

        {/* Course Table */}
        {loadingCourses || usersLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <RefreshCw size={32} className="animate-spin text-blue-600" />
            <p className="mt-4 text-sm font-semibold text-slate-600">
              Loading courses...
            </p>
          </div>
        ) : error || usersError ? null : (
          <CourseTable
            courses={filteredCourses}
            getUserName={getUserName}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Form */}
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

        {/* Details */}
        <CourseDetails
          course={selectedCourse}
          userName={
            selectedCourse
              ? getUserName(selectedCourse.userId)
              : ""
          }
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedCourse(null);
          }}
          onEdit={handleEdit}
        />

        {deletingId !== null && (
          <div className="fixed bottom-5 right-5 z-[120] rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
            Deleting course...
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default CoursesPage;
