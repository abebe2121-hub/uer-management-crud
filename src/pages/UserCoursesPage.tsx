
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  Clock3,
  BookMarked,
  AlertTriangle,
  MoreHorizontal,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import { useCourses } from "../hooks/useCourses";
import userService from "../services/userService";
import type { User } from "../types/User";
import type { Course } from "../types/Course";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

function UserCoursesPage() {
  const { id } = useParams<{ id: string }>();

  // Backend courses
  const {
    courses,
    loading,
    error,
    fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
  } = useCourses(id);

  // Current user information
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState("");

  // Search and modal states
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  // Course form states
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("Programming");
  const [formError, setFormError] = useState("");

  // Action states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch actual user information from PostgreSQL
  useEffect(() => {
    let isMounted = true;

    const fetchUser = async () => {
      if (!id) {
        setUserError("User ID is missing.");
        setUserLoading(false);
        return;
      }

      try {
        setUserLoading(true);
        setUserError("");

        const data = await userService.getById(id);

        if (isMounted) {
          setCurrentUser(data);
        }
      } catch (err) {
        if (isMounted) {
          setUserError(
            getErrorMessage(err, "Failed to load user information.")
          );
        }
      } finally {
        if (isMounted) {
          setUserLoading(false);
        }
      }
    };

    void fetchUser();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const currentUserName = currentUser?.name || "User";

  // Courses are already filtered by user ID in the backend
  const userCourses = courses;

  // Search courses
  const filteredCourses = useMemo(() => {
    const query = search.toLowerCase().trim();

    return userCourses.filter(
      (course) =>
        course.courseName.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query)
    );
  }, [userCourses, search]);

  // Open add modal
  const openAddModal = () => {
    setEditingCourse(null);
    setCourseName("");
    setDescription("");
    setDuration("");
    setCategory("Programming");
    setFormError("");
    setIsModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setCourseName(course.courseName);
    setDescription(course.description);
    setDuration(course.duration);
    setCategory(course.category);
    setFormError("");
    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setEditingCourse(null);
    setFormError("");
  };

  // Create or update course in PostgreSQL
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!id) {
      setFormError("User ID is missing.");
      return;
    }

    if (
      !courseName.trim() ||
      !description.trim() ||
      !duration.trim() ||
      !category.trim()
    ) {
      setFormError("Please complete all fields.");
      return;
    }

    const courseData = {
      courseName: courseName.trim(),
      description: description.trim(),
      duration: duration.trim(),
      category: category.trim(),
    };

    try {
      setIsSubmitting(true);
      setFormError("");

      if (editingCourse) {
        await updateCourse(editingCourse.id, courseData);
      } else {
        await createCourse(courseData);
      }

      setIsModalOpen(false);
      setEditingCourse(null);
      setCourseName("");
      setDescription("");
      setDuration("");
      setCategory("Programming");
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          editingCourse
            ? "Failed to update course. Please try again."
            : "Failed to create course. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete course from PostgreSQL
  const handleDelete = async () => {
    if (!deletingCourse) return;

    try {
      setIsDeleting(true);
      setDeleteError("");

      await deleteCourse(deletingCourse.id);

      setDeletingCourse(null);
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Failed to delete course. Please try again.")
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Course category colors
  const categoryColors: Record<string, string> = {
    Programming: "bg-blue-50 text-blue-700",
    Database: "bg-violet-50 text-violet-700",
    Design: "bg-pink-50 text-pink-700",
    Software: "bg-emerald-50 text-emerald-700",
    Networking: "bg-orange-50 text-orange-700",
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Back navigation */}
        <Link
          to="/users"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Users
        </Link>

        {/* User heading */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-xl font-bold text-blue-700">
              {currentUserName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                User Course Management
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-900">
                {userLoading ? "Loading user..." : currentUserName}
              </h1>

              <p className="mt-1 font-mono text-xs text-slate-400">
                User ID: {id || "Not available"}
              </p>
            </div>
          </div>

          <button
            onClick={openAddModal}
            disabled={!id || userLoading || !!userError}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            Add New Course
          </button>
        </section>

        {/* User error */}
        {userError && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-red-700">{userError}</p>

            <button
              onClick={() => window.location.reload()}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Reload Page
            </button>
          </div>
        )}

        {/* Course loading and error */}
        {error && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={() => void fetchCourses()}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Course statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Courses
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading ? "..." : userCourses.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <BookOpen size={25} />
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
                  {loading
                    ? "..."
                    : new Set(userCourses.map((course) => course.category)).size}
                </h2>
              </div>

              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <BookMarked size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Search Results
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading ? "..." : filteredCourses.length}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <GraduationCap size={25} />
              </div>
            </div>
          </div>
        </section>

        {/* Course list heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Assigned Courses
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Courses assigned to {currentUserName}.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search courses..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </section>

        {/* Course cards */}
        {loading ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading courses from database...
            </p>
          </section>
        ) : filteredCourses.length > 0 ? (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <GraduationCap size={25} />
                  </div>

                  <button
                    type="button"
                    aria-label="Course options"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <div className="mt-5">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      categoryColors[course.category] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {course.category}
                  </span>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {course.courseName}
                  </h3>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                  <Clock3 size={17} className="text-blue-500" />
                  <span>{course.duration}</span>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => openEditModal(course)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => {
                      setDeleteError("");
                      setDeletingCourse(course);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <GraduationCap size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {search ? "No courses found" : "No courses assigned yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {search
                ? "Try another search term."
                : "Start by adding a course for this user."}
            </p>

            {!search && (
              <button
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={18} />
                Add First Course
              </button>
            )}
          </section>
        )}
      </div>

      {/* Add and Edit Course Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isSubmitting
            ) {
              closeModal();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingCourse ? "Edit Course" : "Add New Course"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the course information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Course Name
                </label>

                <input
                  value={courseName}
                  onChange={(event) => setCourseName(event.target.value)}
                  placeholder="e.g. Web Development"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe this course..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Duration
                  </label>

                  <input
                    value={duration}
                    onChange={(event) => setDuration(event.target.value)}
                    placeholder="e.g. 8 weeks"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category
                  </label>

                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option>Programming</option>
                    <option>Database</option>
                    <option>Design</option>
                    <option>Software</option>
                    <option>Networking</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingCourse
                      ? "Save Changes"
                      : "Add Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deletingCourse && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-slate-900">
              Delete this course?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">
                {deletingCourse.courseName}
              </strong>
              ?
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setDeletingCourse(null);
                  setDeleteError("");
                }}
                disabled={isDeleting}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

export default UserCoursesPage;
