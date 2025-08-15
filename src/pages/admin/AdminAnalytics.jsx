import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ticketService from "../../services/ticketService";
import scheduleService from "../../services/scheduleService";
import authService from "../../services/authService";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiUsers,
  FiCalendar,
  FiCreditCard,
  FiRefreshCw,
  FiBarChart,
  FiPieChart,
  FiActivity,
  FiTarget,
  FiMapPin,
  FiClock,
  FiArrowUp,
  FiArrowDown,
} from "react-icons/fi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState("7d");
  // Removed unused stats state - using analytics state instead
  const [analyticsData, setAnalyticsData] = useState(null);
  const [ticketStats, setTicketStats] = useState(null);
  const [analytics, setAnalytics] = useState({
    revenue: { total: 0, thisMonth: 0, lastMonth: 0, growth: 0, daily: [] },
    tickets: {
      total: 0,
      thisMonth: 0,
      byStatus: {},
      byRoute: {},
      conversionRate: 0,
    },
    users: { total: 0, active: 0, newThisMonth: 0, retention: 0 },
    routes: { popular: [], performance: {} },
    timeAnalysis: { peakHours: [], peakDays: [] },
  });

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // Load analytics data from multiple sources
      const [ticketStatsResponse, scheduleStatsResponse, userStatsResponse] =
        await Promise.all([
          ticketService.getTicketStats(),
          scheduleService.getScheduleStats(),
          authService.getUserStats(),
        ]);

      // Process ticket analytics
      if (ticketStatsResponse.success) {
        const ticketData = ticketStatsResponse.data;
        setAnalytics((prev) => ({
          ...prev,
          revenue: {
            total: ticketData.stats?.revenue || 0,
            thisMonth: ticketData.stats?.monthlyRevenue || 0,
            lastMonth: ticketData.stats?.lastMonthRevenue || 0,
            growth: calculateGrowth(
              ticketData.stats?.monthlyRevenue || 0,
              ticketData.stats?.lastMonthRevenue || 0
            ),
            daily: ticketData.dailyRevenue || [],
          },
          tickets: {
            total: ticketData.stats?.total || 0,
            thisMonth: ticketData.stats?.thisMonth || 0,
            byStatus: ticketData.statusBreakdown || {},
            byRoute: ticketData.routeBreakdown || {},
            conversionRate: ticketData.stats?.conversionRate || 0,
          },
        }));
      }

      // Process user analytics
      if (userStatsResponse.success) {
        const userData = userStatsResponse.data;
        setAnalytics((prev) => ({
          ...prev,
          users: {
            total: userData.stats?.total || 0,
            active: userData.stats?.active || 0,
            newThisMonth: userData.stats?.newThisMonth || 0,
            retention: userData.stats?.retention || 0,
          },
        }));
      }

      // Process schedule analytics
      if (scheduleStatsResponse.success) {
        const scheduleData = scheduleStatsResponse.data;
        setAnalytics((prev) => ({
          ...prev,
          routes: {
            popular: scheduleData.popularRoutes || [],
            performance: scheduleData.routePerformance || {},
          },
          timeAnalysis: {
            peakHours: scheduleData.peakHours || [],
            peakDays: scheduleData.peakDays || [],
          },
        }));
      }
    } catch (err) {
      setError("Failed to load analytics data");
      console.error("Analytics error:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateGrowth = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat("id-ID").format(num);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const getGrowthColor = (growth) => {
    if (growth > 0) return "text-green-600";
    if (growth < 0) return "text-red-600";
    return "text-gray-600";
  };

  const getGrowthIcon = (growth) => {
    if (growth > 0) return <FiArrowUp className="w-4 h-4" />;
    if (growth < 0) return <FiArrowDown className="w-4 h-4" />;
    return null;
  };

  // const calculateGrowth = (current, previous) => {
  //   if (previous === 0) return 0;
  //   return ((current - previous) / previous) * 100;
  // };

  // const formatPercentage = (value) => {
  //   return `${value.toFixed(1)}%`;
  // };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600">
              Analisis mendalam performa sistem ferry Anda
            </p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Time Range Selector */}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
              <option value="90d">90 Hari Terakhir</option>
            </select>
            <button
              onClick={loadData}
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
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg">
                  <FiDollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Pendapatan
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : formatCurrency(analytics.revenue.total)}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {ticketStats && (
              <div
                className={`flex items-center text-sm ${getGrowthColor(
                  calculateGrowth(
                    ticketStats.stats.monthlyRevenue,
                    ticketStats.stats.lastMonthRevenue
                  )
                )}`}
              >
                {getGrowthIcon(
                  calculateGrowth(
                    ticketStats.stats.monthlyRevenue,
                    ticketStats.stats.lastMonthRevenue
                  )
                )}
                <span className="ml-1">
                  {formatPercentage(
                    Math.abs(
                      calculateGrowth(
                        ticketStats.stats.monthlyRevenue,
                        ticketStats.stats.lastMonthRevenue
                      )
                    )
                  )}{" "}
                  vs bulan lalu
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Total Tickets */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                  <FiTarget className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Tiket</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : formatNumber(analytics.tickets.total)}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-gray-600">
              {ticketStats ? formatNumber(ticketStats.stats.thisMonth) : 0}{" "}
              tiket bulan ini
            </div>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
                  <FiUsers className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Tingkat Konversi
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : formatPercentage(analytics.tickets.conversionRate)}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-gray-600">Dari total pemesanan</div>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg">
                  <FiActivity className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Rata-rata Nilai Pesanan
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : formatCurrency(analytics.revenue.total > 0 && analytics.tickets.total > 0 ? analytics.revenue.total / analytics.tickets.total : 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-gray-600">Per transaksi</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Tren Pendapatan
            </h3>
            <FiBarChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-80">
            {analytics.revenue.daily && analytics.revenue.daily.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.revenue.daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => [
                      name === "revenue" ? formatCurrency(value) : value,
                      name === "revenue" ? "Pendapatan" : "Tiket",
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10b981"
                    strokeWidth={2}
                    name="Pendapatan"
                  />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Tiket"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Memuat data chart...</p>
              </div>
            )}
          </div>
        </div>

        {/* Ticket Status Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Status Tiket
            </h3>
            <FiPieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-80">
            {Object.keys(analytics.tickets.byStatus).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={Object.entries(analytics.tickets.byStatus).map(
                      ([key, value]) => ({
                        name:
                          key === "confirmed"
                            ? "Dikonfirmasi"
                            : key === "pending"
                            ? "Pending"
                            : key === "cancelled"
                            ? "Dibatalkan"
                            : key === "expired"
                            ? "Kedaluwarsa"
                            : key === "used"
                            ? "Digunakan"
                            : key,
                        value: value,
                        fill:
                          key === "confirmed"
                            ? "#10b981"
                            : key === "pending"
                            ? "#f59e0b"
                            : key === "cancelled"
                            ? "#ef4444"
                            : key === "expired"
                            ? "#6b7280"
                            : key === "used"
                            ? "#3b82f6"
                            : "#9ca3af",
                      })
                    )}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(analytics.tickets.byStatus).map(
                      (entry, index) => {
                        const colors = {
                          confirmed: "#10b981",
                          pending: "#f59e0b",
                          cancelled: "#ef4444",
                          expired: "#6b7280",
                          used: "#3b82f6",
                        };
                        return (
                          <Cell
                            key={`cell-${index}`}
                            fill={colors[entry[0]] || "#9ca3af"}
                          />
                        );
                      }
                    )}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="space-y-4">
                {Object.entries(analytics.tickets.byStatus).map(
                  ([status, count]) => {
                    const total = Object.values(
                      analytics.tickets.byStatus
                    ).reduce((sum, val) => sum + val, 0);
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    const statusColors = {
                      confirmed: "bg-green-500",
                      pending: "bg-yellow-500",
                      cancelled: "bg-red-500",
                      expired: "bg-gray-500",
                      used: "bg-blue-500",
                    };

                    return (
                      <div
                        key={status}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <div
                            className={`w-3 h-3 rounded-full mr-3 ${
                              statusColors[status] || "bg-gray-400"
                            }`}
                          ></div>
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {status}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-sm text-gray-600 mr-2">
                            {count}
                          </span>
                          <span className="text-sm text-gray-500">
                            ({formatPercentage(percentage)})
                          </span>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>
        </div>

        {/* Popular Routes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Rute Populer
            </h3>
            <FiMapPin className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {analyticsData && analyticsData.popularRoutes ? (
              analyticsData.popularRoutes.slice(0, 5).map((route, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full mr-3">
                      <span className="text-sm font-semibold text-blue-600">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {route["schedule.route_from"]} →{" "}
                        {route["schedule.route_to"]}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatNumber(route.bookings)} pemesanan
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(route.revenue || 0)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4">
                Memuat data rute...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Time Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peak Hours */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Jam Sibuk</h3>
            <FiClock className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {analyticsData && analyticsData.peakHours ? (
              analyticsData.peakHours.slice(0, 6).map((hour, index) => {
                const maxBookings = Math.max(
                  ...analyticsData.peakHours.map((h) => h.bookings)
                );
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center">
                      <div className="w-12 text-sm font-medium text-gray-700">
                        {hour.hour}:00
                      </div>
                      <div className="flex-1 mx-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${
                                maxBookings > 0
                                  ? (hour.bookings / maxBookings) * 100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      {formatNumber(hour.bookings)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-gray-500 py-4">
                Memuat data jam sibuk...
              </div>
            )}
          </div>
        </div>

        {/* Peak Days */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Hari Sibuk</h3>
            <FiCalendar className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {analytics.timeAnalysis.peakDays.map((day, index) => {
              const dayNames = {
                0: "Minggu",
                1: "Senin",
                2: "Selasa",
                3: "Rabu",
                4: "Kamis",
                5: "Jumat",
                6: "Sabtu",
              };

              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-16 text-sm font-medium text-gray-700">
                      {dayNames[day.dayOfWeek]}
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{
                            width: `${
                              (day.bookings /
                                Math.max(
                                  ...analytics.timeAnalysis.peakDays.map(
                                    (d) => d.bookings
                                  )
                                )) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {day.bookings}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Ringkasan Performa
          </h3>
          <FiBarChart className="w-5 h-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {loading ? "..." : formatCurrency(analytics.revenue.total)}
            </div>
            <div className="text-sm text-gray-600">Total Pendapatan</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {loading ? "..." : analytics.tickets.total}
            </div>
            <div className="text-sm text-gray-600">Total Tiket Terjual</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {loading ? "..." : analytics.users.total}
            </div>
            <div className="text-sm text-gray-600">Total Pengguna</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
