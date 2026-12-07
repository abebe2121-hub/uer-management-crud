
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  GraduationCap,
  BookOpen,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  CheckCircle2,
  Activity,
  RefreshCw,
  Database,
  Sparkles,
  CalendarDays,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import { Link } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import { useUsers } from "../hooks/useUsers";
import courseService from "../services/courseService";
import type { Course } from "../types/Course";

function DashboardPage() {
  const {
    users,
    loading: usersLoading,
    error: usersError,
    fetchUsers,
  } = useUsers();

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  // Fetch courses belonging to all registered users
  useEffect(() => {
    let isMounted = true;

    const fetchDashboardCourses = async () => {
      if (usersLoading) return;

      if (usersError) {
        setCoursesLoading(false);
        return;
      }

      try {
        setCoursesLoading(true);
        setCoursesError("");

        const courseResults = await Promise.all(
          users.map((user) => courseService.getByUserId(user.id))
        );

        if (!isMounted) return;

        const courses = courseResults.flat();

        setAllCourses(courses);
        setLastChecked(new Date());
      } catch {
        if (isMounted) {
          setCoursesError("Unable to load course statistics.");
          setLastChecked(new Date());
        }
      } finally {
        if (isMounted) {
          setCoursesLoading(false);
        }
      }
    };

    void fetchDashboardCourses();

    return () => {
      isMounted = false;
    };
  }, [users, usersLoading, usersError]);

  // Total courses
  const totalCourses = allCourses.length;

  // Users who have at least one assigned course
  const usersWithCourses = useMemo(() => {
    const userIds = new Set(allCourses.map((course) => course.userId));
    return userIds.size;
  }, [allCourses]);

  // New registrations in the current month
  const newRegistrations = useMemo(() => {
    const now = new Date();

    return users.filter((user) => {
      const createdDate = new Date(user.createdAt);

      return (
        !Number.isNaN(createdDate.getTime()) &&
        createdDate.getMonth() === now.getMonth() &&
        createdDate.getFullYear() === now.getFullYear()
      );
    }).length;
  }, [users]);

  // Recent registered users
  const recentUsers = useMemo(() => {
    return [...users]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [users]);

  // Course distribution by category
  const courseCategories = useMemo(() => {
    const categoryMap = new Map<string, number>();

    allCourses.forEach((course) => {
      const category = course.category?.trim() || "Uncategorized";

      categoryMap.set(
        category,
        (categoryMap.get(category) || 0) + 1
      );
    });

    return Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [allCourses]);

  const databaseConnected =
    !usersLoading &&
    !coursesLoading &&
    !usersError &&
    !coursesError;

  // Dashboard statistics
  const statistics = [
    {
      title: "Total Users",
      value: usersLoading ? "..." : users.length.toLocaleString(),
      description: "Registered in your system",
      icon: Users,
      gradient: "from-blue-500 to-indigo-600",
      background: "bg-blue-50",
      iconColor: "text-blue-600",
      light: "bg-blue-50/70",
    },
    {
      title: "Users with Courses",
      value: coursesLoading ? "..." : usersWithCourses.toLocaleString(),
      description: "Users with assigned courses",
      icon: GraduationCap,
      gradient: "from-violet-500 to-purple-600",
      background: "bg-violet-50",
      iconColor: "text-violet-600",
      light: "bg-violet-50/70",
    },
    {
      title: "Total Courses",
      value: coursesLoading ? "..." : totalCourses.toLocaleString(),
      description: "Courses across all users",
      icon: BookOpen,
      gradient: "from-emerald-500 to-teal-600",
      background: "bg-emerald-50",
      iconColor: "text-emerald-600",
      light: "bg-emerald-50/70",
    },
    {
      title: "New Registrations",
      value: usersLoading ? "..." : newRegistrations.toLocaleString(),
      description: "Registered this month",
      icon: UserPlus,
      gradient: "from-orange-500 to-amber-600",
      background: "bg-orange-50",
      iconColor: "text-orange-600",
      light: "bg-orange-50/70",
    },
  ];

  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-violet-100 text-violet-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
    "bg-emerald-100 text-emerald-700",
  ];

  const categoryColors = [
    "bg-blue-500",
    "bg-violet-500",
    "bg-emerald-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-cyan-500",
  ];

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown";
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const getInitials = (name: string) => {
    return name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Refresh dashboard data
  const handleRefresh = async () => {
    if (refreshing) return;

    try {
      setRefreshing(true);
      await fetchUsers();
    } finally {
      setRefreshing(false);
    }
  };

  const isLoading = usersLoading || coursesLoading;

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Welcome Hero */}
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 px-6 py-9 shadow-xl shadow-blue-950/10 sm:px-9 sm:py-11">

          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">

            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-md">
                <Sparkles size={14} />
                ADMINISTRATOR DASHBOARD
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Welcome back, Administrator!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100/75 sm:text-base">
                Manage your users, monitor courses, and keep your
                management system running smoothly.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-blue-100/70">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={15} />
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>

                <span className="hidden h-1 w-1 rounded-full bg-blue-300 sm:block" />

                <span className="inline-flex items-center gap-2">
                  <Activity size={15} />
                  Live dashboard
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">

              <Link
                to="/users"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                <UserPlus size={18} />
                Manage Users
                <ArrowUpRight size={16} />
              </Link>

              <button
                onClick={() => void handleRefresh()}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Refreshing..." : "Refresh Dashboard"}
              </button>

            </div>
          </div>
        </section>

        {/* Error Message */}
        {(usersError || coursesError) && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">

            <div className="flex items-center gap-3">
              <AlertCircle className="shrink-0 text-red-600" size={20} />

              <p className="text-sm font-medium text-red-700">
                {usersError || coursesError}
              </p>
            </div>

            <button
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="text-sm font-bold text-red-700 hover:underline disabled:opacity-50"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-5 flex items-end justify-between gap-3">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Analytics
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                System Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Important information about your platform.
              </p>
            </div>

            <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 sm:inline-flex">
              Database statistics
            </span>

          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60"
                >

                  <div
                    className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${stat.light} opacity-70 blur-2xl transition duration-300 group-hover:scale-150`}
                  />

                  <div className="relative flex items-center justify-between">

                    <div className={`rounded-xl p-3 ${stat.background} ${stat.iconColor}`}>
                      <Icon size={23} />
                    </div>

                    <span className="text-xs font-semibold text-slate-400">
                      Live data
                    </span>

                  </div>

                  <div className="relative mt-6">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                      {stat.value}
                    </h3>
                  </div>

                  <div className="relative mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <div className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${stat.gradient}`} />

                    <p className="text-xs text-slate-500">
                      {stat.description}
                    </p>
                  </div>

                </div>
              );
            })}

          </div>
        </section>

        {/* Main Content */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Recent Users */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm xl:col-span-2">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">

              <div>
                <div className="flex items-center gap-2">

                  <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                    <Users size={19} />
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    Recent Users
                  </h2>

                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Latest registered users from your database.
                </p>
              </div>

              <Link
                to="/users"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:gap-3 hover:text-blue-700"
              >
                View all users
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[600px] text-left">

                <thead className="bg-slate-50/80">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">User ID</th>
                    <th className="px-6 py-4">Account</th>
                    <th className="px-6 py-4">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {usersLoading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">

                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                        <p className="mt-3 text-sm text-slate-500">
                          Loading users...
                        </p>

                      </td>
                    </tr>
                  ) : recentUsers.length > 0 ? (
                    recentUsers.map((user, index) => (
                      <tr
                        key={user.id}
                        className="group transition hover:bg-blue-50/40"
                      >

                        <td className="px-6 py-4">

                          <Link
                            to={`/users/${user.id}`}
                            className="flex items-center gap-3"
                          >

                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                                avatarColors[index % avatarColors.length]
                              } transition group-hover:scale-105`}
                            >
                              {getInitials(user.name)}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-800 transition group-hover:text-blue-600">
                                {user.name}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                {user.email}
                              </p>
                            </div>

                          </Link>

                        </td>

                        <td
                          className="px-6 py-4 font-mono text-xs text-slate-500"
                          title={user.id}
                        >
                          {user.id.slice(0, 8)}...
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">

                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                            Registered
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                          {formatDate(user.createdAt)}
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">

                        <Users
                          size={32}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          No users registered yet
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          New users will appear here.
                        </p>

                      </td>
                    </tr>
                  )}

                </tbody>
              </table>

            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 p-4 text-center">

              <Link
                to="/users"
                className="text-sm font-bold text-blue-600 transition hover:text-blue-800"
              >
                Manage all users
              </Link>

            </div>
          </div>

          {/* Right Panel */}
          <div className="space-y-6">

            {/* Course Distribution */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

              <div className="flex items-center gap-2">

                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <BarChart3 size={19} />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Course Distribution
                </h2>

              </div>

              <p className="mt-2 text-sm text-slate-500">
                Courses grouped by category.
              </p>

              {coursesLoading ? (
                <div className="py-10 text-center">

                  <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                  <p className="mt-3 text-xs text-slate-500">
                    Loading categories...
                  </p>

                </div>
              ) : coursesError ? (
                <div className="py-8 text-center">

                  <AlertCircle
                    size={25}
                    className="mx-auto text-red-400"
                  />

                  <p className="mt-2 text-xs text-red-600">
                    Could not load course categories.
                  </p>

                </div>
              ) : courseCategories.length > 0 ? (
                <div className="mt-6 space-y-5">

                  {courseCategories.slice(0, 6).map((category, index) => {
                    const percentage =
                      totalCourses > 0
                        ? (category.count / totalCourses) * 100
                        : 0;

                    return (
                      <div key={category.name}>

                        <div className="mb-2 flex items-center justify-between gap-3">

                          <div className="flex min-w-0 items-center gap-2">

                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                categoryColors[index % categoryColors.length]
                              }`}
                            />

                            <span className="truncate text-sm font-semibold text-slate-700">
                              {category.name}
                            </span>

                          </div>

                          <span className="shrink-0 text-xs font-bold text-slate-500">
                            {category.count}
                          </span>

                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              categoryColors[index % categoryColors.length]
                            }`}
                            style={{ width: `${percentage}%` }}
                          />

                        </div>

                      </div>
                    );
                  })}

                  {courseCategories.length > 6 && (
                    <p className="text-xs text-slate-400">
                      And {courseCategories.length - 6} more categories.
                    </p>
                  )}

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">

                      <span className="text-sm font-semibold text-slate-600">
                        Total Courses
                      </span>

                      <span className="text-lg font-extrabold text-slate-900">
                        {totalCourses}
                      </span>

                    </div>
                  </div>

                </div>
              ) : (
                <div className="py-10 text-center">

                  <BookOpen
                    size={30}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No courses available
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Course categories will appear here.
                  </p>

                </div>
              )}

            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

              <div className="flex items-center gap-2">

                <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                  <Sparkles size={19} />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Quick Actions
                </h2>

              </div>

              <p className="mt-2 text-sm text-slate-500">
                Common management tasks.
              </p>

              <div className="mt-5 space-y-3">

                <Link
                  to="/users"
                  className="group flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50/60"
                >

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600 transition group-hover:scale-105">
                      <UserPlus size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Add New User
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Register a new user
                      </p>
                    </div>

                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 transition group-hover:text-blue-600"
                  />

                </Link>

                <Link
                  to="/users"
                  className="group flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-violet-200 hover:bg-violet-50/60"
                >

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600 transition group-hover:scale-105">
                      <Users size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        View All Users
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Manage user records
                      </p>
                    </div>

                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 transition group-hover:text-violet-600"
                  />

                </Link>

              </div>
            </div>

            {/* System Status */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

              <div className="flex items-center justify-between gap-3">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    System Status
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Service availability
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    databaseConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : isLoading
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                  }`}
                >
                  {databaseConnected
                    ? "Connected"
                    : isLoading
                      ? "Checking..."
                      : "Attention"}
                </span>

              </div>

              <div className="mt-5 space-y-4">

                {/* Frontend */}
                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                      <CheckCircle2 size={18} />
                    </div>

                    <span className="text-sm font-medium text-slate-600">
                      Frontend
                    </span>

                  </div>

                  <span className="text-xs font-bold text-emerald-600">
                    Running
                  </span>

                </div>

                {/* Backend API */}
                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <Activity size={18} />
                    </div>

                    <span className="text-sm font-medium text-slate-600">
                      Backend API
                    </span>

                  </div>

                  <span
                    className={`text-xs font-bold ${
                      usersLoading
                        ? "text-amber-600"
                        : usersError
                          ? "text-red-600"
                          : "text-emerald-600"
                    }`}
                  >
                    {usersLoading
                      ? "Checking"
                      : usersError
                        ? "Unavailable"
                        : "Online"}
                  </span>

                </div>

                {/* Database */}
                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                      <Database size={18} />
                    </div>

                    <span className="text-sm font-medium text-slate-600">
                      Database
                    </span>

                  </div>

                  <span
                    className={`text-xs font-bold ${
                      isLoading
                        ? "text-amber-600"
                        : databaseConnected
                          ? "text-emerald-600"
                          : "text-red-600"
                    }`}
                  >
                    {isLoading
                      ? "Checking"
                      : databaseConnected
                        ? "Connected"
                        : "Check connection"}
                  </span>

                </div>

                {/* Last Checked */}
                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                      <Clock3 size={18} />
                    </div>

                    <span className="text-sm font-medium text-slate-600">
                      Last checked
                    </span>

                  </div>

                  <span className="text-xs font-medium text-slate-500">
                    {lastChecked
                      ? lastChecked.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Waiting..."}
                  </span>

                </div>

              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-3">

                <p className="text-xs leading-5 text-slate-500">
                  System information is based on successful API requests
                  and database records.
                </p>

              </div>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">

          <p>User Management System</p>

          <p>
            Dashboard powered by Spring Boot and PostgreSQL
          </p>

        </footer>

      </div>
    </MainLayout>
  );
}

export default DashboardPage;
