
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Users,
  Layers3,
  TrendingUp,
  RefreshCw,
  Clock,
  GraduationCap,
  AlertCircle,
  ArrowUpRight,
  UserRound,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import { useUsers } from "../hooks/useUsers";
import courseService from "../services/courseService";
import type { Course } from "../types/Course";
import { Link } from "react-router-dom";

interface UserCourseStats {
  userId: string;
  userName: string;
  userEmail: string;
  courseCount: number;
}

function CourseAnalyticsPage() {
  const { users, loading: usersLoading, error: usersError, fetchUsers } =
    useUsers();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseError, setCourseError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loading = usersLoading || loadingCourses;

  // Fetch all courses belonging to all users.
  const fetchAnalytics = async () => {
    try {
      setLoadingCourses(true);
      setCourseError(null);

      await fetchUsers();

      // useUsers owns its own state. This request uses the users
      // currently available in the hook.
      const allUsers = await import("../services/userService").then(
        (module) => module.default.getAll()
      );

      const courseResults = await Promise.all(
        allUsers.map((user) => courseService.getByUserId(user.id))
      );

      const allCourses = courseResults.flat();

      setCourses(allCourses);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to load course analytics:", error);
      setCourseError(
        "Unable to load course analytics. Please check your backend connection."
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    void fetchAnalytics();
    // Initial page load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Calculate analytics.
  const categoryStats = useMemo(() => {
    const categories: Record<string, number> = {};

    courses.forEach((course) => {
      const category = course.category?.trim() || "Uncategorized";
      categories[category] = (categories[category] || 0) + 1;
    });

    return Object.entries(categories)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [courses]);

  const userStats = useMemo<UserCourseStats[]>(() => {
    return users
      .map((user) => ({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        courseCount: courses.filter(
          (course) => course.userId === user.id
        ).length,
      }))
      .sort((a, b) => b.courseCount - a.courseCount);
  }, [users, courses]);

  const latestCourses = useMemo(() => {
    return [...courses]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 6);
  }, [courses]);

  const activeUsers = userStats.filter(
    (user) => user.courseCount > 0
  ).length;

  const totalCategories = categoryStats.length;

  const maximumCategoryCount = Math.max(
    ...categoryStats.map((category) => category.count),
    1
  );

  const getUserName = (userId: string) => {
    return users.find((user) => user.id === userId)?.name || "Unknown User";
  };

  const formatDate = (date: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <MainLayout>
      <div className="space-y-8 pb-10">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <BarChart3 size={17} />
              <span>Analytics & Reports</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Course Analytics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor course distribution, user activity, and learning statistics.
            </p>
          </div>

          <button
            onClick={() => void fetchAnalytics()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Analytics
          </button>
        </div>

        {/* Last Updated */}
        {lastUpdated && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={14} />
            Last updated: {lastUpdated.toLocaleString()}
          </div>
        )}

        {/* Error Message */}
        {(usersError || courseError) && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Analytics loading problem</p>
              <p className="mt-1 text-sm">
                {courseError || usersError}
              </p>
              <button
                onClick={() => void fetchAnalytics()}
                className="mt-2 text-sm font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <RefreshCw
              size={35}
              className="animate-spin text-blue-600"
            />
            <p className="mt-4 font-semibold text-slate-700">
              Loading course analytics...
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Collecting data from your database
            </p>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {/* Total Courses */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <BookOpen size={24} />
                  </div>
                  <TrendingUp size={19} className="text-blue-500" />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  Total Courses
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {courses.length}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  All registered courses
                </p>
              </div>

              {/* Categories */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                    <Layers3 size={24} />
                  </div>
                  <ArrowUpRight size={19} className="text-purple-500" />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  Course Categories
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {totalCategories}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  Different learning categories
                </p>
              </div>

              {/* Total Users */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-green-50 p-3 text-green-600">
                    <Users size={24} />
                  </div>
                  <TrendingUp size={19} className="text-green-500" />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  Total Users
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {users.length}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  Registered users
                </p>
              </div>

              {/* Active Users */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                    <GraduationCap size={24} />
                  </div>
                  <TrendingUp size={19} className="text-orange-500" />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  Active Learners
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {activeUsers}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  Users with assigned courses
                </p>
              </div>
            </section>

            {/* Analytics Sections */}
            <section className="grid gap-6 xl:grid-cols-2">

              {/* Category Distribution */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Course Distribution
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Courses grouped by category
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <BarChart3 size={22} />
                  </div>
                </div>

                {categoryStats.length === 0 ? (
                  <div className="py-14 text-center">
                    <Layers3
                      size={35}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-medium text-slate-600">
                      No course categories yet
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Add courses to see category analytics.
                    </p>
                  </div>
                ) : (
                  <div className="mt-8 space-y-6">
                    {categoryStats.map((category) => (
                      <div key={category.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="truncate text-sm font-semibold text-slate-700">
                            {category.name}
                          </span>

                          <span className="shrink-0 text-sm font-bold text-slate-900">
                            {category.count}{" "}
                            <span className="font-normal text-slate-400">
                              ({Math.round(
                                (category.count / courses.length) * 100
                              )}%)
                            </span>
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-700"
                            style={{
                              width: `${
                                (category.count / maximumCategoryCount) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Most Active Users */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Most Active Users
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Users with the most courses
                    </p>
                  </div>

                  <div className="rounded-xl bg-green-50 p-3 text-green-600">
                    <Users size={22} />
                  </div>
                </div>

                {userStats.filter((user) => user.courseCount > 0).length === 0 ? (
                  <div className="py-14 text-center">
                    <UserRound
                      size={35}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-medium text-slate-600">
                      No active users yet
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Users with courses will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 space-y-2">
                    {userStats
                      .filter((user) => user.courseCount > 0)
                      .slice(0, 6)
                      .map((user, index) => (
                        <Link
                          key={user.userId}
                          to={`/users/${user.userId}`}
                          className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
                            {index + 1}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {user.userName}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              {user.userEmail}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-lg font-bold text-slate-900">
                              {user.courseCount}
                            </p>
                            <p className="text-xs text-slate-400">
                              Courses
                            </p>
                          </div>
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            </section>

            {/* Recent Courses */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Recently Added Courses
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    The latest courses registered in the system
                  </p>
                </div>

                <span className="w-fit rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  {courses.length} Total Courses
                </span>
              </div>

              {latestCourses.length === 0 ? (
                <div className="py-16 text-center">
                  <BookOpen
                    size={38}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 font-semibold text-slate-600">
                    No courses found
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Courses will appear here after they are created.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4">Course</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Assigned User</th>
                        <th className="px-6 py-4">Duration</th>
                        <th className="px-6 py-4">Created Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {latestCourses.map((course) => (
                        <tr
                          key={course.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                <BookOpen size={18} />
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {course.courseName}
                                </p>
                                <p className="mt-1 max-w-56 truncate text-xs text-slate-400">
                                  {course.description || "No description"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
                              {course.category || "Uncategorized"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <Link
                              to={`/users/${course.userId}`}
                              className="text-sm font-medium text-blue-600 hover:underline"
                            >
                              {getUserName(course.userId)}
                            </Link>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {course.duration || "Not specified"}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-500">
                            {formatDate(course.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Courses Per User */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Courses Assigned Per User
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Overview of course assignments for registered users
                </p>
              </div>

              {userStats.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No users found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead className="border-b border-slate-100 bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-4">User</th>
                        <th className="px-5 py-4">Email</th>
                        <th className="px-5 py-4">Assigned Courses</th>
                        <th className="px-5 py-4">Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {userStats.map((user) => (
                        <tr
                          key={user.userId}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                            {user.userName}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-500">
                            {user.userEmail}
                          </td>

                          <td className="px-5 py-4">
                            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                              {user.courseCount} Courses
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <Link
                              to={`/users/${user.userId}/courses`}
                              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                            >
                              View Courses →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </MainLayout>
  );
}

export default CourseAnalyticsPage;
