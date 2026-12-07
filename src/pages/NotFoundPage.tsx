
import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, SearchX } from "lucide-react";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-xl text-center">

        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 text-blue-600">
          <SearchX size={38} />
        </div>

        <h1 className="text-8xl font-extrabold tracking-tight text-blue-600 sm:text-9xl">
          404
        </h1>

        <h2 className="mt-6 text-2xl font-bold text-slate-800 sm:text-3xl">
          Page Not Found
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
          Sorry! The page you are looking for does not exist,
          may have been moved, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Home size={18} />
            Back to Dashboard
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>

        </div>

        <p className="mt-12 text-xs text-slate-400">
          © {new Date().getFullYear()} User Management System
        </p>

      </div>
    </div>
  );
}

export default NotFoundPage;
