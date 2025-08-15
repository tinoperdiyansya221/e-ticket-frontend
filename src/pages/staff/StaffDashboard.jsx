import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import scheduleService from '../../services/scheduleService';
import ticketService from '../../services/ticketService';
import { useToast } from '../../contexts/ToastContext';
import {
  FiCalendar,
  FiCreditCard,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiRefreshCw,
  FiEye,
  FiUsers,
  FiTrendingUp,
  FiActivity
} from 'react-icons/fi';
import LoadingSpinner from '../../components/LoadingSpinner';

const StaffDashboard = () => {
  const { showError } = useToast();
  const [stats, setStats] = useState({
    schedules: { total: 0, active: 0, today: 0 },
    tickets: { total: 0, validated: 0, pending: 0, todayValidated: 0 },
    validation: { todayCount: 0, weekCount: 0, monthCount: 0 }
  });
  const [todaySchedules, setTodaySchedules] = useState([]);
  const [recentValidations, setRecentValidations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load statistics
      const [scheduleStatsResponse, staffStatsResponse] = await Promise.all([
        scheduleService.getStaffScheduleStats(),
        ticketService.getStaffStats()
      ]);

      if (scheduleStatsResponse.success) {
        setStats(prev => ({
          ...prev,
          schedules: scheduleStatsResponse.data.stats
        }));
      }

      if (staffStatsResponse.success) {
        const staffStats = staffStatsResponse.data;
        setStats(prev => ({
          ...prev,
          tickets: {
            total: staffStats.todayTickets || 0,
            validated: staffStats.totalValidatedToday || 0,
            pending: staffStats.pendingValidation || 0,
            todayValidated: staffStats.todayValidated || 0
          },
          validation: {
            todayCount: staffStats.todayValidated || 0,
            weekCount: staffStats.totalValidatedByStaff || 0,
            monthCount: staffStats.totalValidatedByStaff || 0
          }
        }));
      }

      // Load today's schedules
      const schedulesResponse = await scheduleService.getSchedules({
        date: new Date().toISOString().split('T')[0],
        limit: 5
      });

      if (schedulesResponse.success) {
        setTodaySchedules(schedulesResponse.data.schedules || []);
      }

      // Load recent validations (today's tickets)
      const todayTicketsResponse = await ticketService.getTodayTickets({
        status: 'validated',
        limit: 5
      });

      if (todayTicketsResponse.success) {
        setRecentValidations(todayTicketsResponse.data.tickets || []);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showError('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Memuat dashboard..." />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Petugas</h1>
          <p className="text-gray-600">Kelola validasi tiket dan pantau jadwal hari ini</p>
        </div>
        <button
          onClick={loadDashboardData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw className="w-4 h-4" />
          Perbarui
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Schedules */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Jadwal Hari Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.schedules.today}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiCalendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <Link
              to="/staff/schedules"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Lihat semua jadwal →
            </Link>
          </div>
        </div>

        {/* Today's Validations */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Validasi Hari Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.validation.todayCount}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <Link
              to="/staff/validate"
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              Validasi tiket →
            </Link>
          </div>
        </div>

        {/* Week Validations */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Validasi Minggu Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.validation.weekCount}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">Performa mingguan</span>
          </div>
        </div>

        {/* Total Tickets */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tiket</p>
              <p className="text-2xl font-bold text-gray-900">{stats.tickets.total}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <FiCreditCard className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-500">
              {stats.tickets.validated} tervalidasi
            </span>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedules */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Jadwal Hari Ini</h2>
              <Link
                to="/staff/schedules"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Lihat semua
              </Link>
            </div>
          </div>
          <div className="p-6">
            {todaySchedules.length === 0 ? (
              <div className="text-center py-8">
                <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Tidak ada jadwal hari ini</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todaySchedules.map((schedule) => (
                  <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <FiMapPin className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {schedule.departure_location} → {schedule.arrival_location}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <FiClock className="w-4 h-4" />
                          <span>{formatTime(schedule.departure_time)} - {formatTime(schedule.arrival_time)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FiUsers className="w-4 h-4" />
                          <span>{schedule.available_seats} kursi tersisa</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">
                        {formatCurrency(schedule.price)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {schedule.ticketCount || 0} tiket
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Validations */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Validasi Terbaru</h2>
              <Link
                to="/staff/validate"
                className="text-sm text-green-600 hover:text-green-700 font-medium"
              >
                Validasi tiket
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentValidations.length === 0 ? (
              <div className="text-center py-8">
                <FiCheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada validasi hari ini</p>
                <Link
                  to="/staff/validate"
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FiCheckCircle className="w-4 h-4" />
                  Mulai Validasi
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentValidations.map((ticket) => (
                  <div key={ticket.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">
                          Tiket #{ticket.id}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          Tervalidasi
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {ticket.passenger_name} • {formatDate(ticket.updatedAt)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {ticket.Schedule?.departure_location} → {ticket.Schedule?.arrival_location}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(ticket.total_amount)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatTime(ticket.updatedAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Aksi Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/staff/validate"
            className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
          >
            <div className="p-2 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="font-medium text-gray-900">Validasi Tiket</div>
              <div className="text-sm text-gray-600">Scan QR code tiket</div>
            </div>
          </Link>

          <Link
            to="/staff/schedules"
            className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCalendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-gray-900">Lihat Jadwal</div>
              <div className="text-sm text-gray-600">Jadwal keberangkatan</div>
            </div>
          </Link>

          <Link
            to="/staff/dashboard"
            onClick={loadDashboardData}
            className="flex items-center gap-3 p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiActivity className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="font-medium text-gray-900">Refresh Data</div>
              <div className="text-sm text-gray-600">Perbarui statistik</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;