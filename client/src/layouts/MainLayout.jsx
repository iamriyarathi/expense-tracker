import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br 
      from-indigo-50 via-white to-cyan-50 
      dark:from-gray-900 dark:via-gray-900 dark:to-gray-800
      transition-colors duration-300">

      {/* Sidebar (ONLY when open) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-64 bg-white dark:bg-gray-900 shadow-xl">
            <Sidebar />
          </div>

          {/* Overlay */}
          <div
            className="flex-1 bg-black/50"
            onClick={toggleSidebar}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Navbar onMenuClick={toggleSidebar} />
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>

    </div>
  );
}

export default MainLayout;
