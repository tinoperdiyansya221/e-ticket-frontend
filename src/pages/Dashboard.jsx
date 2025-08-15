import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import scheduleService from "../services/scheduleService";
import ticketService from "../services/ticketService";
import {
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiClock,
  FiUsers,
  FiDollarSign,
  FiArrowRight,
  FiPlus,
} from "react-icons/fi";

const Dashboard = () => {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load recent schedules and user tickets
      const [schedulesResponse, ticketsResponse] = await Promise.all([
        scheduleService.getSchedules({ limit: 6, status: "active" }),
        ticketService.getUserTickets(),
      ]);

      if (schedulesResponse.success) {
        setSchedules(schedulesResponse.data || []);
      }

      if (ticketsResponse.success) {
        setTickets(ticketsResponse.data || []);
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
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getTicketStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      active: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      used: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Selamat datang kembali, {user?.name}!</h1>
        <p className="text-blue-100">
          Siap untuk petualangan berikutnya ke Pulau Bokori?
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/schedules"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <FiCalendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">
                Lihat Jadwal
              </h3>
              <p className="text-gray-500">Cari dan pesan tiket ferry</p>
            </div>
            <FiArrowRight className="ml-auto w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
          </div>
        </Link>

        <Link
          to="/tickets"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <FiCreditCard className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Tiket Saya</h3>
              <p className="text-gray-500">Lihat tiket yang telah dipesan</p>
            </div>
            <FiArrowRight className="ml-auto w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Recent Tickets */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Tiket Terbaru
            </h2>
            <Link
              to="/tickets"
              className="text-sm text-blue-600 hover:text-blue-500 font-medium"
            >
              Lihat semua
            </Link>
          </div>
        </div>
        <div className="p-6">
          {tickets.length === 0 ? (
            <div className="text-center py-8">
              <FiCreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Belum ada tiket
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Pesan tiket ferry pertama Anda untuk memulai.
              </p>
              <div className="mt-6">
                <Link
                  to="/schedules"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <FiPlus className="-ml-1 mr-2 h-4 w-4" />
                  Pesan Tiket
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.slice(0, 3).map((ticket) => (
                <div
                  key={ticket.id}
                  className="border-b-2 border-gray-200 pb-3 transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-medium text-gray-900">
                          {ticket.schedule?.route_from}
                        </span>
                        <FiArrowRight className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">
                          {ticket.schedule?.route_to}
                        </span>
                      </div>
                      <div className="flex-col items-center space-y-2  text-sm text-gray-500">
                        <div className="flex items-center">
                          <FiCalendar className="w-4 h-4 mr-1" />
                          {formatDate(ticket.schedule?.departure_date)}
                        </div>
                        <div className="flex items-center">
                          <FiClock className="w-4 h-4 mr-1" />
                          {ticket.schedule?.departure_time}
                        </div>
                        <div className="flex items-center">
                          <FiUsers className="w-4 h-4 mr-1" />
                          {ticket.passenger_count} penumpang
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm sm:text-lg font-semibold text-gray-900 mb-1">
                        {formatCurrency(ticket.total_price)}
                      </div>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTicketStatusColor(
                          ticket.ticket_status
                        )}`}
                      >
                        {ticket.ticket_status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Available Schedules */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Jadwal Tersedia
            </h2>
            <Link
              to="/schedules"
              className="text-sm text-blue-600 hover:text-blue-500 font-medium"
            >
              Lihat semua
            </Link>
          </div>
        </div>
        <div className="p-6">
          {schedules.length === 0 ? (
            <div className="text-center py-8">
              <FiCalendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Tidak ada jadwal tersedia
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Periksa kembali nanti untuk jadwal ferry baru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {schedules.slice(0, 6).map((schedule) => (
                <div
                  key={schedule.id}
                  className="mb-3 border-b-2 border-gray-200 pb-2 transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <FiMapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">
                        {schedule.route_from} → {schedule.route_to}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FiCalendar className="w-4 h-4 mr-1" />
                        {formatDate(schedule.departure_date)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FiClock className="w-4 h-4 mr-1" />
                        {schedule.departure_time}
                      </div>
                      <div className="flex items-center">
                        <FiUsers className="w-4 h-4 mr-1" />
                        {schedule.available_seats}/{schedule.capacity}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div className="flex items-center font-semibold text-gray-900">
                        {formatCurrency(schedule.price)}
                      </div>
                      <Link
                        to={`/schedules/${schedule.id}/book`}
                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Pesan Sekarang
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
