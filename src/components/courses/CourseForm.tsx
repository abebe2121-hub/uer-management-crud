
import { useEffect, useState, type FormEvent } from "react";
import { BookOpen, X } from "lucide-react";

import type { Course, CourseRequest } from "../../types/Course";
import type { User } from "../../types/User";

interface CourseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (course: CourseRequest, userId: string) => Promise<void>;
  users: User[];
  initialCourse?: Course | null;
}

function CourseForm({
  isOpen,
  onClose,
  onSubmit,
  users,
  initialCourse,
}: CourseFormProps) {
  const [userId, setUserId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(initialCourse);

  useEffect(() => {
    if (initialCourse) {
      setUserId(initialCourse.userId);
      setCourseName(initialCourse.courseName);
      setDescription(initialCourse.description || "");
      setDuration(initialCourse.duration || "");
      setCategory(initialCourse.category || "");
    } else {
      setUserId(users[0]?.id || "");
      setCourseName("");
      setDescription("");
      setDuration("");
      setCategory("");
    }

    setError(null);
  }, [initialCourse, users, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!userId) {
      setError("Please select a user.");
      return;
    }

    if (!courseName.trim()) {
      setError("Course name is required.");
      return;
    }

    if (!category.trim()) {
      setError("Course category is required.");
      return;
    }

    const courseData: CourseRequest = {
      courseName: courseName.trim(),
      description: description.trim(),
      duration: duration.trim(),
      category: category.trim(),
    };

    try {
      setLoading(true);
      await onSubmit(courseData, userId);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save course. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BookOpen size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {isEditing ? "Edit Course" : "Create New Course"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isEditing
                  ? "Update the course information."
                  : "Add a new course to your system."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close form"
          >
            <X size={21} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {/* User */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Assign to User <span className="text-red-500">*</span>
            </label>

            <select
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              disabled={loading || users.length === 0}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100"
            >
              <option value="">Select a user</option>

              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>

            {users.length === 0 && (
              <p className="mt-2 text-xs text-red-500">
                No users available. Create a user first.
              </p>
            )}
          </div>

          {/* Course Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Course Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              value={courseName}
              onChange={(event) => setCourseName(event.target.value)}
              placeholder="e.g. Full Stack Web Development"
              maxLength={150}
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* Category and Duration */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="e.g. Programming"
                maxLength={100}
                required
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Duration
              </label>

              <input
                type="text"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="e.g. 3 Months"
                maxLength={50}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what students will learn in this course..."
              rows={4}
              disabled={loading}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || users.length === 0}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Course"
                  : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CourseForm;
