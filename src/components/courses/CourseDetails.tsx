
import { Link } from "react-router-dom";
import {
  BookOpen,
  UserRound,
  Clock,
  CalendarDays,
  Tag,
  FileText,
  X,
  Pencil,
} from "lucide-react";

import type { Course } from "../../types/Course";

interface CourseDetailsProps {
  course: Course | null;
  userName: string;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (course: Course) => void;
}

function CourseDetails({
  course,
  userName,
  isOpen,
  onClose,
  onEdit,
}: CourseDetailsProps) {
  if (!isOpen || !course) return null;

  const formatDate = (date: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-8 text-white">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/10" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white/15 p-4">
                <BookOpen size={30} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
                  Course Details
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  {course.courseName}
                </h2>

                <p className="mt-1 text-sm text-blue-100">
                  Course ID: {course.id}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Close details"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">

          {/* Main Information */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">
              Course Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Tag size={17} />
                  <span className="text-xs font-semibold uppercase">
                    Category
                  </span>
                </div>

                <p className="mt-2 font-semibold text-slate-800">
                  {course.category || "Uncategorized"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock size={17} />
                  <span className="text-xs font-semibold uppercase">
                    Duration
                  </span>
                </div>

                <p className="mt-2 font-semibold text-slate-800">
                  {course.duration || "Not specified"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <CalendarDays size={17} />
                  <span className="text-xs font-semibold uppercase">
                    Created Date
                  </span>
                </div>

                <p className="mt-2 font-semibold text-slate-800">
                  {formatDate(course.createdAt)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <UserRound size={17} />
                  <span className="text-xs font-semibold uppercase">
                    Assigned User
                  </span>
                </div>

                <Link
                  to={`/users/${course.userId}`}
                  onClick={onClose}
                  className="mt-2 block truncate font-semibold text-blue-600 hover:underline"
                >
                  {userName}
                </Link>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <FileText size={18} className="text-slate-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Description
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {course.description || "No course description provided."}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => onEdit(course)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <Pencil size={17} />
              Edit Course
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseDetails;
