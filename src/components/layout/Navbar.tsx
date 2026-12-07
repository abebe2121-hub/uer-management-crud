
import { Menu, Search, Bell, ChevronDown } from "lucide-react";
import { useLocation } from "react-router-dom";

interface NavbarProps {
  onMenuClick: () => void;
}

function Navbar({ onMenuClick }: NavbarProps) {
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname === "/dashboard") return "Dashboard";
    if (location.pathname === "/users") return "Users";
    if (location.pathname.includes("/courses")) return "User Courses";

    return "User Management";
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {getPageTitle()}
          </h2>
          <p className="hidden text-sm text-slate-500 sm:block">
            Welcome to your management workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Search"
        >
          <Search size={21} />
        </button>

        <button
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="hidden h-8 border-l border-slate-200 sm:block" />

        <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
            A
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Administrator
            </p>
            <p className="text-xs text-slate-500">Admin</p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-500 sm:block" />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
