import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  FiHome,
  FiCalendar,
  FiCreditCard,
  FiUsers,
  FiBarChart,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiPlus,
  FiDollarSign,
} from "react-icons/fi";

const Layout = ({ children }) => {
  const { user, logout, isAdmin, isStaff } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      { name: "Dashboard", href: "/dashboard", icon: FiHome },
      { name: "Jadwal", href: "/schedules", icon: FiCalendar },
      { name: "Tiket Saya", href: "/tickets", icon: FiCreditCard },
    ];

    if (isAdmin()) {
      return [
        { name: "Dashboard", href: "/admin/dashboard", icon: FiHome },
        { name: "Jadwal", href: "/admin/schedules", icon: FiCalendar },
        { name: "Tiket", href: "/admin/tickets", icon: FiCreditCard },
        { name: "Pembayaran", href: "/admin/payments", icon: FiDollarSign },
        {
          name: "Verifikasi Pembayaran",
          href: "/admin/payment-verification",
          icon: FiCreditCard,
        },
        { name: "Pengguna", href: "/admin/users", icon: FiUsers },
        // { name: "Analitik", href: "/admin/analytics", icon: FiBarChart },
      ];
    }

    if (isStaff()) {
      return [
        { name: "Dashboard", href: "/staff/dashboard", icon: FiHome },
        {
          name: "Validasi Tiket",
          href: "/staff/validate",
          icon: FiCreditCard,
        },
      ];
    }

    return baseItems;
  };

  const navigation = getNavigationItems();

  const isActive = (href) => {
    return (
      location.pathname === href || location.pathname.startsWith(href + "/")
    );
  };

  return (
    <div className="h-screen flex overflow-y-hidden bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed h-screen overflow-y-hidden inset-y-0 left-0 z-50 w-64 bg-blue-50 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-blue-600">
                E-Ticket Bokori
              </h1>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(item.href)
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon
                    className={`mr-3 h-5 w-5 ${
                      isActive(item.href)
                        ? "text-blue-500"
                        : "text-gray-400 group-hover:text-gray-500"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex mt-4 items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-red-300 hover:text-gray-900 transition-colors"
          >
            <FiLogOut className="mr-3 h-5 text-gray-400 w-5" />
            Keluar
          </button>
        </nav>

        {/* User info and logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center mb-3">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <FiUser className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="w-full">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <FiMenu className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Selamat datang kembali, {user?.name}!
              </span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="h-[calc(100vh-64px)] bg-gray-200 overflow-y-scroll">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
