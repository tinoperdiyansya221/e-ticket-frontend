import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import scheduleService from "../services/scheduleService";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiArrowRight,
} from "react-icons/fi";

const Schedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    route_from: "",
    route_to: "",
    departure_date: "",
    departure_time: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [times, setTimes] = useState([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    loadSchedules();
    loadRoutesAndTimes();
  }, []);

  const loadRoutesAndTimes = async () => {
    try {
      const [routesResponse, timesResponse] = await Promise.all([
        scheduleService.getAvailableRoutes(),
        scheduleService.getAvailableTimes(),
      ]);

      if (routesResponse.success) {
        const routeOptions = routesResponse.data.routes.map((route) => ({
          value: route,
          label: route,
        }));
        setRoutes(routeOptions);
      }

      if (timesResponse.success) {
        const timeOptions = timesResponse.data.times.map((time) => ({
          value: time,
          label: time,
        }));
        setTimes(timeOptions);
      }
    } catch (error) {
      console.error("Error loading routes and times:", error);
    }
  };

  const loadSchedules = async (searchFilters = {}, page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await scheduleService.getSchedules({
        status: "active",
        page: page,
        limit: itemsPerPage,
        ...searchFilters,
      });

      if (response.success) {
        setSchedules(response.data || []);

        // Update pagination state
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages || 1);
          setTotalItems(response.pagination.totalItems || 0);
          setCurrentPage(response.pagination.currentPage || 1);
        }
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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== "")
    );
    setCurrentPage(1); // Reset to first page when searching
    loadSchedules(activeFilters, 1);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setCurrentPage(page);
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== "")
      );
      loadSchedules(activeFilters, page);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      route_from: "",
      route_to: "",
      departure_date: "",
      departure_time: "",
    });
    loadSchedules();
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

  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Jadwal Ferry
        </h1>
        <p className="text-gray-600">
          Cari dan pesan tiket ferry Anda ke Pulau Bokori
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">
            Cari Jadwal
          </h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FiFilter className="w-4 h-4 mr-2" />
            {showFilters ? "Sembunyikan Filter" : "Tampilkan Filter"}
          </button>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Route From */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dari
              </label>
              <select
                name="route_from"
                value={filters.route_from}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Semua Lokasi</option>
                {routes.map((route) => (
                  <option key={route.value} value={route.value}>
                    {route.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Route To */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ke
              </label>
              <select
                name="route_to"
                value={filters.route_to}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Locations</option>
                {routes.map((route) => (
                  <option key={route.value} value={route.value}>
                    {route.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Departure Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                name="departure_date"
                value={filters.departure_date}
                onChange={handleFilterChange}
                min={getTodayDate()}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Departure Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Waktu
              </label>
              <select
                name="departure_time"
                value={filters.departure_time}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Semua Waktu</option>
                {times.map((time) => (
                  <option key={time.value} value={time.value}>
                    {time.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Buttons */}
          <div className="flex items-center space-x-3">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
            >
              <FiSearch className="w-4 h-4 mr-2" />
              Cari
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4 mr-2" />
              Bersihkan
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Schedules List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Jadwal Tersedia ({schedules.length})
          </h2>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : schedules.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Tidak ada jadwal ditemukan
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Coba sesuaikan kriteria pencarian Anda atau periksa kembali nanti.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="border-b-2 border-gray-200 pb-3 transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      {/* Route */}
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="flex items-center space-x-2">
                          <FiMapPin className="w-5 h-5 text-gray-400" />
                          <span className="text-sm sm:text-lg font-semibold text-gray-900">
                            {schedule.route_from}
                          </span>
                        </div>
                        <FiArrowRight className="w-5 h-5 text-gray-400" />
                        <div className="flex items-center space-x-2">
                          <FiMapPin className="w-5 h-5 text-gray-400" />
                          <span className="text-sm sm:text-lg font-semibold text-gray-900">
                            {schedule.route_to}
                          </span>
                        </div>
                      </div>

                      {/* Schedule Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <FiCalendar className="w-4 h-4 mr-2" />
                          <span>{formatDate(schedule.departure_date)}</span>
                        </div>
                        <div className="flex items-center">
                          <FiClock className="w-4 h-4 mr-2" />
                          <span>{schedule.departure_time}</span>
                        </div>
                        <div className="flex items-center">
                          <FiUsers className="w-4 h-4 mr-2" />
                          <span>
                            {schedule.available_seats} dari {schedule.capacity}{" "}
                            kursi tersedia
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      {schedule.description && (
                        <p className="mt-3 text-sm text-gray-600">
                          {schedule.description}
                        </p>
                      )}
                    </div>

                    {/* Price and Book Button */}
                    <div className="mt-4 md:mt-0 md:ml-6 text-left md:text-right">
                      <div className="text-2xl font-bold text-gray-900 mb-3">
                        {formatCurrency(schedule.price)}
                      </div>
                      <div className="text-sm text-gray-500 mb-4">
                        per orang
                      </div>
                      {schedule.available_seats > 0 ? (
                        <Link
                          to={`/schedules/${schedule.id}/book`}
                          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                        >
                          Pesan Sekarang
                        </Link>
                      ) : (
                        <button
                          disabled
                          className="inline-flex items-center px-6 py-3 bg-gray-300 text-gray-500 font-medium rounded-md cursor-not-allowed"
                        >
                          Habis Terjual
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && schedules.length > 0 && totalPages > 1 && (
            <div className="mt-8 flex flex-col sm:flex-row sm:justify-center sm:items-center space-y-4 sm:space-y-0">
              <div className="flex items-center justify-center space-x-1 sm:space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-2 py-1 sm:px-4 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Prev
                </button>

                {/* Mobile pagination - simplified */}
                <div className="flex items-center space-x-1 sm:hidden">
                  {totalPages <= 3 ? (
                    // Show all pages if 3 or less
                    Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => handlePageChange(i + 1)}
                        className={`px-2 py-1 text-xs border rounded-md ${
                          i + 1 === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))
                  ) : (
                    // Show 1, 2, ..., last for more than 3 pages
                    <>
                      <button
                        onClick={() => handlePageChange(1)}
                        className={`px-2 py-1 text-xs border rounded-md ${
                          1 === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        1
                      </button>
                      <button
                        onClick={() => handlePageChange(2)}
                        className={`px-2 py-1 text-xs border rounded-md ${
                          2 === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        2
                      </button>
                      {totalPages > 3 && (
                        <span className="px-1 text-xs text-gray-500">...</span>
                      )}
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        className={`px-2 py-1 text-xs border rounded-md ${
                          totalPages === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                {/* Desktop pagination - full */}
                <div className="hidden sm:flex items-center space-x-2">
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
                        className={`px-4 py-2 text-sm border rounded-md ${
                          pageNum === currentPage
                            ? "bg-blue-600 text-white border-blue-600"
                            : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 sm:px-4 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Berikutnya
                </button>
              </div>

              <div className="text-center sm:ml-6 text-xs sm:text-sm text-gray-700">
                Menampilkan {(currentPage - 1) * itemsPerPage + 1} hingga{" "}
                {Math.min(currentPage * itemsPerPage, totalItems)} dari{" "}
                {totalItems} jadwal
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Schedules;
