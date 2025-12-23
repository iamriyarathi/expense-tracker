import { Menu } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { auth } from "../firebase/firebaseConfig";
import { signOut } from "firebase/auth";

function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch {
      alert("Logout failed");
    }
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">

        {/* LEFT SIDE */}
        <div className="flex items-center gap-3">
          {/* Hamburger */}
          <button
            onClick={onMenuClick}
            className="dark:text-white"
          >
            <Menu size={26} />
          </button>

          <h1 className="font-bold text-lg dark:text-white">
            Expense Tracker
          </h1>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* User email (hidden on small screens) */}
              <span className="hidden md:block text-sm dark:text-gray-300">
                {user.email}
              </span>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="text-blue-600 dark:text-blue-400"
              >
                Login
              </NavLink>

              <NavLink
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
              >
                Create Account
              </NavLink>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
