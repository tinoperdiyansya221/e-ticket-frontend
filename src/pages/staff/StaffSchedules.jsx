import React, { useState, useEffect } from "react";
import { useToast } from "../../contexts/ToastContext";
import scheduleService from "../../services/scheduleService";
import {
  FiMapPin,
  FiClock,
  FiUsers,
  FiRefreshCw,
  FiCalendar,
  FiArrowRight,
  FiFilter,
  FiSearch,
} from "react-icons/fi";
import LoadingSpinner from "../../components/LoadingSpinner";

const StaffSchedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { showError, showSuccess } = useToast();

  useEffect(() => {
    loadTodaySchedules();
  }, []);

  const loadTodaySchedules = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await scheduleService.getSchedules({
        date: today,
        status: 'active'
      });
      
      if (response.success) {
        setSchedules(response.data || []);
      }
    } catch (error) {
      console.error("Error loading schedules:", error);
      showError("Gagal memuat jadwal hari ini");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time) => {
    if (!time) return "-";
    return time.substring(0, 5);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(date).toLocaleDateString("id-ID", options);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { label: "Aktif", color: "bg-green-100 text-green-800" },
      cancelled: { label: "Dibatalkan", color: "bg-red-100 text-red-800" },
      completed: { label: "Selesai", color: "bg-gray-100 text-gray-800" },
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  // Filter schedules based on search and status
  const filteredSchedules = schedules.filter((schedule) => {
    const matchesSearch =
      schedule.route_from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.route_to.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.vehicle_number.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || schedule.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jadwal Hari Ini</h1>
          <p className="mt-1 text-sm text-gray-600">
            {formatDate(new Date())}
          </p>
        </div>
        <button
          onClick={loadTodaySchedules}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <FiRefreshCw className="h-4 w-4 mr-2" />
          Perbarui
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Cari rute atau nomor kendaraan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiFilter className="h-5 w-5 text-gray-400" />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="cancelled">Dibatalkan</option>
              <option value="completed">Selesai</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCalendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Jadwal</p>
              <p className="text-2xl font-bold text-gray-900">{schedules.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiUsers className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Jadwal Aktif</p>
              <p className="text-2xl font-bold text-gray-900">
                {schedules.filter(s => s.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiMapPin className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Kapasitas</p>
              <p className="text-2xl font-bold text-gray-900">
                {schedules.reduce((total, schedule) => total + (schedule.capacity || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Schedules List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Daftar Jadwal ({filteredSchedules.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredSchedules.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada jadwal yang ditemukan</p>
            </div>
          ) : (
            filteredSchedules.map((schedule) => (
              <div key={schedule.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <div className="flex items-center text-lg font-medium text-gray-900">
                        <FiMapPin className="h-5 w-5 mr-2 text-gray-400" />
                        {schedule.route_from}
                        <FiArrowRight className="h-4 w-4 mx-2 text-gray-400" />
                        {schedule.route_to}
                      </div>
                      {getStatusBadge(schedule.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <FiClock className="h-4 w-4 mr-2" />
                        <span>Berangkat: {formatTime(schedule.departure_time)}</span>
                      </div>
                      <div className="flex items-center">
                        <FiClock className="h-4 w-4 mr-2" />
                        <span>Tiba: {formatTime(schedule.arrival_time)}</span>
                      </div>
                      <div className="flex items-center">
                        <FiUsers className="h-4 w-4 mr-2" />
                        <span>Kapasitas: {schedule.capacity} kursi</span>
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium">No. Kendaraan: {schedule.vehicle_number}</span>
                      </div>
                    </div>

                    {schedule.available_seats !== undefined && (
                      <div className="mt-2 text-sm">
                        <span className="text-green-600 font-medium">
                          {schedule.available_seats} kursi tersisa
                        </span>
                        <span className="text-gray-500 ml-2">
                          dari {schedule.capacity} kursi
                        </span>
                      </div>
                    )}

                    <div className="mt-3 text-lg font-bold text-blue-600">
                      Rp {schedule.price?.toLocaleString('id-ID') || '0'}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffSchedules;