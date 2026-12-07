
import { Link } from "react-router-dom";
import {
  BookOpen,
  Pencil,
  Trash2,
  Eye,
  Clock,
} from "lucide-react";

import type { Course } from "../../types/Course";

interface CourseTableProps {
  courses: Course[];
  getUserName: (userId: string) => string;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}

function CourseTable({
  courses,
  getUserName,
  onEdit,
  onDelete,
}: CourseTableProps) {
  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <BookOpen size={30} />
        </div>

        <h3 className="mt-5 text-lg font-bold text-slate-800">
          No courses found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          There are no courses matching your search.
        </p>
      </div>
    );
  }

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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-slate-50">
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4">Course</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Assigned User</th>
              <th className="px-6 py-4">Duration</th>
              <th className="px-6 py-4">Created Date</th>
              <th className="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {courses.map((course) => (
              <tr
                key={course.id}
                className="transition hover:bg-slate-50"
              >
                {/* Course */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <BookOpen size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {course.courseName}
                      </p>

                      <p className="mt-1 max-w-52 truncate text-xs text-slate-400">
                        {course.description || "No description"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="px-6 py-4">
                  <span className="inline-flex rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
                    {course.category || "Uncategorized"}
                  </span>
                </td>

                {/* Assigned User */}
                <td className="px-6 py-4">
                  <Link
                    to={`/users/${course.userId}`}
                    className="text-sm font-medium text-blue-600 transition hover:text-blue-800 hover:underline"
                  >
                    {getUserName(course.userId)}
                  </Link>
                </td>

                {/* Duration */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock size={15} className="text-slate-400" />
                    {course.duration || "Not specified"}
                  </div>
                </td>

                {/* Date */}
                <td className="px-6 py-4 text-sm text-slate-500">
                  {formatDate(course.createdAt)}
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      to={`/users/${course.userId}/courses`}
                      title="View user's courses"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Eye size={17} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onEdit(course)}
                      title="Edit course"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(course)}
                      title="Delete course"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-bold text-slate-800">
            {courses.length}
          </span>{" "}
          courses
        </p>
      </div>
    </div>
  );
}

export default CourseTable;
