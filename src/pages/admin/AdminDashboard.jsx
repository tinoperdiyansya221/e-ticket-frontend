import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import scheduleService from "../../services/scheduleService";
import ticketService from "../../services/ticketService";
import authService from "../../services/authService";
import {
  FiUsers,
  FiCalendar,
  FiCreditCard,
  FiDollarSign,
  FiTrendingUp,
  FiClock,
  FiMapPin,
  FiRefreshCw,
  FiPlus,
  FiEye,
} from "react-icons/fi";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    schedules: { total: 0, active: 0, today: 0 },
    tickets: { total: 0, confirmed: 0, pending: 0, revenue: 0 },
    users: { total: 0, active: 0, newThisWeek: 0 },
  });
  const [recentSchedules, setRecentSchedules] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // Load statistics
      const [scheduleStatsResponse, ticketStatsResponse, userStatsResponse] =
        await Promise.all([
          scheduleService.getScheduleStats(),
          ticketService.getTicketStats(),
          authService.getUserStats(),
        ]);

      if (scheduleStatsResponse.success) {
        setStats((prev) => ({
          ...prev,
          schedules: scheduleStatsResponse.data.stats,
        }));
      }

      if (ticketStatsResponse.success) {
        setStats((prev) => ({
          ...prev,
          tickets: ticketStatsResponse.data.stats,
        }));
      }

      if (userStatsResponse.success) {
        setStats((prev) => ({
          ...prev,
          users: userStatsResponse.data.stats,
        }));
      }

      // Load recent data
      const [schedulesResponse, ticketsResponse] = await Promise.all([
        scheduleService.getSchedules({ limit: 5 }),
        ticketService.getAllTickets({ limit: 5 }),
      ]);

      if (schedulesResponse.success) {
        setRecentSchedules(schedulesResponse.data.schedules || []);
      }

      if (ticketsResponse.success) {
        setRecentTickets(ticketsResponse.data.tickets || []);
      }
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("id-ID", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTicketStatusColor = (status) => {
    const colors = {
      pending: "text-yellow-600 bg-yellow-100",
      confirmed: "text-green-600 bg-green-100",
      cancelled: "text-red-600 bg-red-100",
      used: "text-blue-600 bg-blue-100",
    };
    return colors[status] || "text-gray-600 bg-gray-100";
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Dashboard Admin
            </h1>
            <p className="text-gray-600">
              Ringkasan sistem pemesanan ferry Anda
            </p>
          </div>
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
          >
            <FiRefreshCw
              className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Perbarui
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Schedules */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                <FiCalendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Jadwal</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "..." : stats.schedules?.total || 0}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-600">
              <span>
                {loading ? "..." : stats.schedules?.active || 0} aktif
              </span>
              <span className="mx-2">•</span>
              <span>
                {loading ? "..." : stats.schedules?.today || 0} hari ini
              </span>
            </div>
          </div>
        </div>

        {/* Total Tickets */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg">
                <FiCreditCard className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Tiket</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "..." : stats.tickets?.total || 0}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-600">
              <span>
                {loading ? "..." : stats.tickets?.confirmed || 0} dikonfirmasi
              </span>
              <span className="mx-2">•</span>
              <span>
                {loading ? "..." : stats.tickets?.pending || 0} menunggu
              </span>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-lg">
                <FiDollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Pendapatan
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "..." : formatCurrency(stats.tickets?.revenue || 0)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-green-600">
              <FiTrendingUp className="w-4 h-4 mr-1" />
              <span>Bulan ini</span>
            </div>
          </div>
        </div>

        {/* Active Users */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
                <FiUsers className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Pengguna Aktif
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "..." : stats.users.total}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-600">
              <span>{stats.users.newThisWeek} baru minggu ini</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Aksi Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/schedules/new"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mr-4">
              <FiPlus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Tambah Jadwal</h3>
              <p className="text-sm text-gray-600">Buat jadwal ferry baru</p>
            </div>
          </Link>

          <Link
            to="/admin/schedules"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mr-4">
              <FiCalendar className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Kelola Jadwal</h3>
              <p className="text-sm text-gray-600">Lihat dan edit jadwal</p>
            </div>
          </Link>

          <Link
            to="/admin/tickets"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mr-4">
              <FiCreditCard className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Kelola Tiket</h3>
              <p className="text-sm text-gray-600">Lihat semua pemesanan</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Schedules */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">
                Jadwal Terbaru
              </h2>
              <Link
                to="/admin/schedules"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Lihat semua
              </Link>
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            ) : recentSchedules.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Tidak ada jadwal ditemukan
              </p>
            ) : (
              <div className="space-y-4">
                {recentSchedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                        <FiMapPin className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {schedule.route_from} → {schedule.route_to}
                        </p>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <FiCalendar className="w-3 h-3" />
                          <span>{formatDate(schedule.departure_date)}</span>
                          <FiClock className="w-3 h-3 ml-2" />
                          <span>{schedule.departure_time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(schedule.price)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {schedule.available_seats}/{schedule.total_seats} kursi
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">
                Pemesanan Terbaru
              </h2>
              <Link
                to="/admin/tickets"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Lihat semua
              </Link>
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            ) : recentTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Tidak ada tiket ditemukan
              </p>
            ) : (
              <div className="space-y-4">
                {recentTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                        <FiCreditCard className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {ticket.passenger_name}
                        </p>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span className="font-mono">
                            {ticketService.formatTicketCode(ticket.ticket_code)}
                          </span>
                          <span>•</span>
                          <span>{formatDateTime(ticket.booking_date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTicketStatusColor(
                          ticket.ticket_status
                        )}`}
                      >
                        {ticket.ticket_status}
                      </span>
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        {formatCurrency(ticket.total_price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
