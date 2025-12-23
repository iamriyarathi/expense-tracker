import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  List,
  Folder,
  BarChart3,
  User,
  Settings,
  CalendarRange,
  TrendingUp,
} from "lucide-react";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add-expense", label: "Add Expense", icon: PlusCircle },
  { to: "/all-expenses", label: "All Expenses", icon: List },
  { to: "/categories", label: "Categories", icon: Folder },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/yearly-analytics", label: "Yearly Analytics", icon: CalendarRange },
  { to: "/year-comparison", label: "Year Comparison", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside
      className="
        h-full w-64
        bg-white dark:bg-gray-900
        border-r dark:border-gray-700
        px-5 py-6
      "
    >
      

      {/* 👇 spacing added here */}
      <nav className="flex flex-col gap-5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `
              flex items-center gap-5
              px-4 py-3
              rounded-xl
              transition-all duration-200
              ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-700 dark:text-gray-300 hover:bg-indigo-100 dark:hover:bg-gray-800"
              }
              `
            }
          >
            <link.icon size={20} className="shrink-0" />
            <span className="font-medium">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
