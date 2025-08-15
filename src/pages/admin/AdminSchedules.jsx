import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import scheduleService from "../../services/scheduleService";
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiEye,
  FiX,
} from "react-icons/fi";

const AdminSchedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRoute, setFilterRoute] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [availableRoutes, setAvailableRoutes] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;
  const [selectedSchedules, setSelectedSchedules] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  useEffect(() => {
    loadSchedules();
    loadAvailableRoutes();
  }, []);

  // Reset selected schedules when data changes
  useEffect(() => {
    setSelectedSchedules([]);
  }, [schedules]);

  const loadSchedules = async (page = currentPage) => {
    try {
      setLoading(true);
      setError("");

      const response = await scheduleService.getSchedules({
        page: page,
        limit: itemsPerPage,
      });

      if (response.success) {
        setSchedules(response.data || []);
        setTotalPages(response.pagination?.totalPages || 1);
        setTotalItems(response.pagination?.totalItems || 0);
        setCurrentPage(page);
      } else {
        setError(response.message || "Failed to load schedules");
      }
    } catch (err) {
      setError("Failed to load schedules");
      console.error("Schedules error:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableRoutes = async () => {
    try {
      const response = await scheduleService.getAvailableRoutes();
      if (response.success) {
        setAvailableRoutes(response.data.routes || []);
      }
    } catch (err) {
      console.error("Routes error:", err);
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin menghapus jadwal ini? Tindakan ini tidak dapat dibatalkan."
      )
    ) {
      return;
    }

    try {
      setDeleting(scheduleId);
      const response = await scheduleService.deleteSchedule(scheduleId);

      if (response.success) {
        setSuccessMessage("Jadwal berhasil dihapus");
        // If current page becomes empty after deletion, go to previous page
        const newTotalItems = totalItems - 1;
        const newTotalPages = Math.ceil(newTotalItems / itemsPerPage);
        const pageToLoad =
          currentPage > newTotalPages
            ? Math.max(1, newTotalPages)
            : currentPage;
        loadSchedules(pageToLoad);
      } else {
        setError(response.message || "Gagal menghapus jadwal");
      }
    } catch (err) {
      setError("Gagal menghapus jadwal");
      console.error("Delete schedule error:", err);
    } finally {
      setDeleting(null);
    }
  };

  const handleSelectSchedule = (scheduleId) => {
    setSelectedSchedules(prev => {
      if (prev.includes(scheduleId)) {
        return prev.filter(id => id !== scheduleId);
      } else {
        return [...prev, scheduleId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedSchedules.length === filteredSchedules.length) {
      setSelectedSchedules([]);
    } else {
      setSelectedSchedules(filteredSchedules.map(schedule => schedule.id));
    }
  };

  const handleBulkDeleteClick = () => {
    if (selectedSchedules.length === 0) {
      setError("Pilih jadwal yang ingin dihapus");
      return;
    }
    setShowBulkDeleteModal(true);
  };

  const handleBulkDeleteConfirm = async () => {
    try {
      setBulkDeleting(true);
      const response = await scheduleService.bulkDeleteSchedules(selectedSchedules);

      if (response.success) {
        setSuccessMessage(`Berhasil menghapus ${response.data.deletedCount} jadwal`);
        setSelectedSchedules([]);
        // If current page becomes empty after deletion, go to previous page
        const newTotalItems = totalItems - selectedSchedules.length;
        const newTotalPages = Math.ceil(newTotalItems / itemsPerPage);
        const pageToLoad =
          currentPage > newTotalPages
            ? Math.max(1, newTotalPages)
            : currentPage;
        loadSchedules(pageToLoad);
      } else {
        setError(response.message || "Gagal menghapus jadwal");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus jadwal");
      console.error("Bulk delete error:", err);
    } finally {
      setBulkDeleting(false);
      setShowBulkDeleteModal(false);
    }
  };

  const handleBulkDeleteCancel = () => {
    setShowBulkDeleteModal(false);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadSchedules(page);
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
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const isScheduleActive = (schedule) => {
    const now = new Date();
    const scheduleDateTime = new Date(
      `${schedule.departure_date}T${schedule.departure_time}`
    );
    return scheduleDateTime > now;
  };

  const getScheduleStatusColor = (schedule) => {
    if (!isScheduleActive(schedule)) {
      return "bg-gray-100 text-gray-800";
    }
    if (schedule.available_seats === 0) {
      return "bg-red-100 text-red-800";
    }
    if (schedule.available_seats < schedule.total_seats * 0.2) {
      return "bg-yellow-100 text-yellow-800";
    }
    return "bg-green-100 text-green-800";
  };

  const getScheduleStatus = (schedule) => {
    if (!isScheduleActive(schedule)) {
      return "Expired";
    }
    if (schedule.available_seats === 0) {
      return "Full";
    }
    if (schedule.available_seats < schedule.total_seats * 0.2) {
      return "Almost Full";
    }
    return "Available";
  };

  // Filter schedules based on search and filters
  const filteredSchedules = schedules.filter((schedule) => {
    const matchesSearch =
      schedule.route_from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.route_to.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRoute =
      !filterRoute ||
      `${schedule.route_from} - ${schedule.route_to}` === filterRoute;

    const matchesDate = !filterDate || schedule.departure_date === filterDate;

    return matchesSearch && matchesRoute && matchesDate;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Kelola Jadwal
            </h1>
            <p className="text-gray-600">Buat dan kelola jadwal ferry</p>
            {selectedSchedules.length > 0 && (
              <p className="text-sm text-blue-600 mt-1">
                {selectedSchedules.length} jadwal dipilih
              </p>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {selectedSchedules.length > 0 && (
              <button
                onClick={handleBulkDeleteClick}
                disabled={bulkDeleting}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <FiTrash2 className="w-4 h-4 mr-2" />
                {bulkDeleting ? "Menghapus..." : `Hapus ${selectedSchedules.length} Jadwal`}
              </button>
            )}
            <button
              onClick={loadSchedules}
              disabled={loading}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
            >
              <FiRefreshCw
                className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <Link
                to="/admin/schedules/new"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FiPlus className="w-4 h-4 mr-2" />
                Tambah Jadwal
              </Link>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center justify-between">
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-green-500 hover:text-green-700"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="text-red-500 hover:text-red-700"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Cari rute..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Route Filter */}
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterRoute}
              onChange={(e) => setFilterRoute(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="">Semua Rute</option>
              {availableRoutes.map((route, index) => (
                <option key={index} value={route}>
                  {route}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="relative">
            <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="Pilih Tanggal"
            />
          </div>
        </div>
      </div>

      {/* Schedules List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Jadwal ({filteredSchedules.length})
            </h2>
            {selectedSchedules.length > 0 && (
              <span className="text-sm text-blue-600">
                {selectedSchedules.length} dipilih
              </span>
            )}
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredSchedules.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {schedules.length === 0
                  ? "Tidak ada jadwal ditemukan"
                  : "Tidak ada jadwal yang sesuai dengan filter"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {schedules.length === 0
                  ? "Buat jadwal ferry pertama Anda untuk memulai."
                  : "Coba sesuaikan kriteria pencarian atau filter Anda."}
              </p>
              {schedules.length === 0 && (
                <div className="mt-6">
                  <Link
                    to="/admin/schedules/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <FiPlus className="w-4 h-4 mr-2" />
                    Tambah Jadwal
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={selectedSchedules.length === filteredSchedules.length && filteredSchedules.length > 0}
                        onChange={handleSelectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rute
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal & Waktu
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kursi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Harga
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSchedules.map((schedule) => (
                    <tr key={schedule.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedSchedules.includes(schedule.id)}
                          onChange={() => handleSelectSchedule(schedule.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiMapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {schedule.route_from} → {schedule.route_to}
                            </div>
                            <div className="text-sm text-gray-500">
                              Ferry {schedule.ferry_name || "N/A"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div>
                            <div className="flex items-center text-sm text-gray-900">
                              <FiCalendar className="w-4 h-4 mr-1" />
                              {formatDate(schedule.departure_date)}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <FiClock className="w-4 h-4 mr-1" />
                              {schedule.departure_time}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiUsers className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {schedule.available_seats}/{schedule.total_seats}
                            </div>
                            <div className="text-sm text-gray-500">
                              Tersedia
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiDollarSign className="w-4 h-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency(schedule.price)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getScheduleStatusColor(
                            schedule
                          )}`}
                        >
                          {getScheduleStatus(schedule)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/admin/schedules/${schedule.id}`}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="Lihat Detail"
                          >
                            <FiEye className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/admin/schedules/${schedule.id}/edit`}
                            className="text-indigo-600 hover:text-indigo-900 p-1"
                            title="Edit Jadwal"
                          >
                            <FiEdit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDeleteSchedule(schedule.id)}
                            disabled={deleting === schedule.id}
                            className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50"
                            title="Hapus Jadwal"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && schedules.length > 0 && totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                  {totalItems} schedules
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-1 text-sm border rounded-md ${
                          pageNum === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <FiTrash2 className="w-6 h-6 text-red-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Konfirmasi Hapus Jadwal
                  </h3>
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-3">
                  Apakah Anda yakin ingin menghapus <span className="font-semibold text-gray-900">{selectedSchedules.length} jadwal</span> yang dipilih?
                </p>
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm text-red-800">
                    <strong>Peringatan:</strong> Tindakan ini tidak dapat dibatalkan. Semua data jadwal dan tiket terkait akan dihapus secara permanen.
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={handleBulkDeleteCancel}
                  disabled={bulkDeleting}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleBulkDeleteConfirm}
                  disabled={bulkDeleting}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center"
                >
                  {bulkDeleting && (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  {bulkDeleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSchedules;
