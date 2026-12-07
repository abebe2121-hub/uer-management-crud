
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  Mail,
  UserRound,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  GraduationCap,
  RefreshCw,
  Hash,
  UserCheck,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import userService from "../services/userService";
import { useCourses } from "../hooks/useCourses";
import type { User } from "../types/User";

function getErrorMessage(error: unknown): string {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
  };

  return (
    apiError.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [userError, setUserError] = useState("");

  const {
    courses,
    loading: loadingCourses,
    error: coursesError,
    fetchCourses,
  } = useCourses(id);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch one user from PostgreSQL
  const fetchUser = useCallback(async () => {
    if (!id) {
      setUserError("User ID is missing.");
      setLoadingUser(false);
      return;
    }

    try {
      setLoadingUser(true);
      setUserError("");

      const data = await userService.getById(id);
      setUser(data);
    } catch (error) {
      setUserError(getErrorMessage(error));
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchUser();
  }, [fetchUser]);

  // Open edit modal
  const openEditModal = () => {
    if (!user) return;

    setFormName(user.name);
    setFormEmail(user.email);
    setFormError("");
    setIsEditOpen(true);
  };

  // Update user in PostgreSQL
  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) return;

    const name = formName.trim();
    const email = formEmail.trim().toLowerCase();

    if (!name || !email) {
      setFormError("Please complete all fields.");
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError("");

      const updatedUser = await userService.update(user.id, {
        name,
        email,
      });

      setUser(updatedUser);
      setIsEditOpen(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete user from PostgreSQL
  const handleDelete = async () => {
    if (!user) return;

    try {
      setIsDeleting(true);

      await userService.delete(user.id);

      navigate("/users", {
        replace: true,
        state: { message: "User deleted successfully." },
      });
    } catch (error) {
      alert(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading screen
  if (loadingUser) {
    return (
      <MainLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading user details from database...
          </p>
        </div>
      </MainLayout>
    );
  }

  // User not found or API error
  if (!user) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <UserRound size={32} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            User Not Found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {userError || "We couldn't find this user."}
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => void fetchUser()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              to="/users"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Back to Users
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Page heading */}
        <section>
          <Link
            to="/users"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Users
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
                User Administration
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                User Details
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                View and manage this user's account and assigned courses.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={openEditModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
              >
                <Pencil size={17} />
                Edit User
              </button>

              <button
                onClick={() => setIsDeleteOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
              >
                <Trash2 size={17} />
                Delete User
              </button>
            </div>
          </div>
        </section>

        {/* Profile card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-6 text-white shadow-xl sm:p-8">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-3xl font-bold shadow-lg backdrop-blur">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Registered User
                </span>

                <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                  User Profile
                </span>
              </div>

              <h2 className="break-words text-2xl font-bold sm:text-3xl">
                {user.name}
              </h2>

              <p className="mt-2 flex items-center gap-2 break-all text-sm text-blue-100">
                <Mail size={16} className="shrink-0" />
                {user.email}
              </p>

              <p className="mt-3 flex items-center gap-2 break-all text-xs text-blue-200/80">
                <Hash size={14} className="shrink-0" />
                {user.id}
              </p>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Assigned Courses
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {loadingCourses ? "..." : courses.length}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Courses linked to this user
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <BookOpen size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Account Status
                </p>

                <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                  Registered
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  User account exists
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <UserCheck size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Registration Date
                </p>

                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {formatDate(user.createdAt)}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Account creation date
                </p>
              </div>

              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <CalendarDays size={25} />
              </div>
            </div>
          </div>
        </section>

        {/* User information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Basic information associated with this account.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserRound size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Full Name
                </p>
                <p className="mt-1 break-words font-semibold text-slate-800">
                  {user.name}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <Mail size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Email Address
                </p>
                <p className="mt-1 break-all font-semibold text-slate-800">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CalendarDays size={20} />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Created At
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {formatDate(user.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Clock size={20} />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Last Updated
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {formatDate(user.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Assigned courses */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Assigned Courses
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Courses assigned to {user.name}.
              </p>
            </div>

            <Link
              to={`/users/${user.id}/courses`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <GraduationCap size={18} />
              Manage Courses
            </Link>
          </div>

          <div className="p-5 sm:p-6">
            {coursesError && (
              <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
                <p className="text-sm text-red-700">{coursesError}</p>

                <button
                  onClick={() => void fetchCourses()}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            )}

            {loadingCourses ? (
              <div className="flex flex-col items-center py-12">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
                <p className="mt-3 text-sm text-slate-500">
                  Loading assigned courses...
                </p>
              </div>
            ) : courses.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="group rounded-2xl border border-slate-200 p-5 transition hover:border-blue-300 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                        <BookOpen size={23} />
                      </div>

                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                        {course.category || "General"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-slate-900">
                      {course.courseName}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {course.description || "No description available."}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs text-slate-500">
                        Duration:{" "}
                        <strong className="text-slate-700">
                          {course.duration || "Not specified"}
                        </strong>
                      </span>

                      <span className="font-mono text-xs text-slate-400">
                        #{course.id}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <GraduationCap size={30} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  No Courses Assigned
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  This user has not been assigned any courses yet.
                </p>

                <Link
                  to={`/users/${user.id}/courses`}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <BookOpen size={17} />
                  Assign First Course
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Edit user modal */}
      {isEditOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setIsEditOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit User
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update this user's information.
                </p>
              </div>

              <button
                onClick={() => setIsEditOpen(false)}
                disabled={isSubmitting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={formName}
                  onChange={(event) => setFormName(event.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={formEmail}
                  onChange={(event) => setFormEmail(event.target.value)}
                  placeholder="Enter email address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  required
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  disabled={isSubmitting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-slate-900">
              Delete this user?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">{user.name}</strong>?
              All courses assigned to this user will also be deleted.
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsDeleteOpen(false)}
                disabled={isDeleting}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

export default UserDetailsPage;
