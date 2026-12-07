
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardPage from "./pages/DashboardPage";
import UsersPage from "./pages/UsersPage";
import UserCoursesPage from "./pages/UserCoursesPage";
import UserDetailsPage from "./pages/UserDetailsPage";
import NotFoundPage from "./pages/NotFoundPage";
import CourseAnalyticsPage from "./pages/CourseAnalyticsPage";
import CoursesPage from "./pages/CoursesPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/users" element={<UsersPage />} />

        {/* User Details */}
        <Route path="/users/:id" element={<UserDetailsPage />} />

        {/* User Courses */}
        <Route path="/users/:id/courses" element={<UserCoursesPage />} />
        <Route path="/analytics" element={<CourseAnalyticsPage />} />

        <Route path="/courses" element={<CoursesPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
