import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiSave, FiX } from "react-icons/fi";
import scheduleService from "../../services/scheduleService";
import { toast } from "react-hot-toast";

const EditSchedule = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [availableRoutes, setAvailableRoutes] = useState([]);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [originalSchedule, setOriginalSchedule] = useState(null);
  const [formData, setFormData] = useState({
    departure_time: "",
    departure_date: "",
    route_from: "Kendari",
    route_to: "Pulau Bokori",
    capacity: 50,
    price: 25000,
    description: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadSchedule();
    loadAvailableRoutes();
    loadAvailableTimes();
  }, [id]);

  const loadSchedule = async () => {
    try {
      setLoadingSchedule(true);
      const response = await scheduleService.getScheduleById(id);

      if (response.success) {
        const schedule = response.data;
        setOriginalSchedule(schedule);
        setFormData({
          departure_time: schedule.departure_time,
          departure_date: schedule.departure_date,
          route_from: schedule.route_from,
          route_to: schedule.route_to,
          capacity: schedule.capacity,
          price: schedule.price,
          description: schedule.description || "",
        });
      } else {
        toast.error("Jadwal tidak ditemukan");
        navigate("/admin/schedules");
      }
    } catch (error) {
      console.error("Load schedule error:", error);
      toast.error("Gagal memuat data jadwal");
      navigate("/admin/schedules");
    } finally {
      setLoadingSchedule(false);
    }
  };

  const loadAvailableRoutes = async () => {
    try {
      const response = await scheduleService.getAvailableRoutes();
      if (response.success) {
        setAvailableRoutes(response.data.routes || []);
      }
    } catch (error) {
      console.error("Load routes error:", error);
    }
  };

  const loadAvailableTimes = async () => {
    try {
      const response = await scheduleService.getAvailableTimes();
      if (response.success) {
        setAvailableTimes(response.data.times || []);
      }
    } catch (error) {
      console.error("Load times error:", error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.departure_time) {
      newErrors.departure_time = "Waktu keberangkatan harus diisi";
    }

    if (!formData.departure_date) {
      newErrors.departure_date = "Tanggal keberangkatan harus diisi";
    } else {
      const selectedDate = new Date(formData.departure_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.departure_date =
          "Tanggal keberangkatan tidak boleh di masa lalu";
      }
    }

    if (!formData.route_from) {
      newErrors.route_from = "Rute asal harus diisi";
    }

    if (!formData.route_to) {
      newErrors.route_to = "Rute tujuan harus diisi";
    }

    if (formData.route_from === formData.route_to) {
      newErrors.route_to = "Rute tujuan harus berbeda dengan rute asal";
    }

    if (!formData.capacity || formData.capacity < 1) {
      newErrors.capacity = "Kapasitas harus lebih dari 0";
    } else if (formData.capacity > 200) {
      newErrors.capacity = "Kapasitas maksimal 200 penumpang";
    }

    // Check if reducing capacity below current bookings
    if (
      originalSchedule &&
      formData.capacity <
        originalSchedule.capacity - originalSchedule.available_seats
    ) {
      newErrors.capacity = `Kapasitas tidak boleh kurang dari ${
        originalSchedule.capacity - originalSchedule.available_seats
      } (jumlah penumpang yang sudah memesan)`;
    }

    if (!formData.price || formData.price < 1000) {
      newErrors.price = "Harga minimal Rp 1.000";
    } else if (formData.price > 1000000) {
      newErrors.price = "Harga maksimal Rp 1.000.000";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Mohon periksa kembali data yang diisi");
      return;
    }

    try {
      setLoading(true);
      const response = await scheduleService.updateSchedule(id, formData);

      if (response.success) {
        toast.success("Jadwal berhasil diperbarui");
        navigate("/admin/schedules");
      } else {
        toast.error(response.message || "Gagal memperbarui jadwal");
      }
    } catch (error) {
      console.error("Update schedule error:", error);
      toast.error(error.response?.data?.message || "Gagal memperbarui jadwal");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const hasBookings =
    originalSchedule &&
    originalSchedule.capacity - originalSchedule.available_seats > 0;

  if (loadingSchedule) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/admin/schedules")}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5 mr-2" />
              Kembali
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Jadwal</h1>
              <p className="text-gray-600 mt-1">
                Perbarui informasi jadwal penyebrangan
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Warning */}
      {hasBookings && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Perhatian: Jadwal ini sudah memiliki pemesanan
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Jadwal ini sudah memiliki{" "}
                  <strong>
                    {originalSchedule.capacity -
                      originalSchedule.available_seats}
                  </strong>{" "}
                  pemesanan. Perubahan tertentu mungkin dibatasi untuk
                  melindungi penumpang yang sudah memesan.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Route Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Informasi Rute
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rute Asal *
                </label>
                <select
                  name="route_from"
                  value={formData.route_from}
                  onChange={handleInputChange}
                  disabled={hasBookings}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.route_from ? "border-red-500" : "border-gray-300"
                  } ${hasBookings ? "bg-gray-100 cursor-not-allowed" : ""}`}
                >
                  <option value="Kendari">Kendari</option>
                  <option value="Pulau Bokori">Pulau Bokori</option>
                </select>
                {hasBookings && (
                  <p className="text-sm text-gray-500 mt-1">
                    Rute tidak dapat diubah karena sudah ada pemesanan
                  </p>
                )}
                {errors.route_from && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.route_from}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rute Tujuan *
                </label>
                <select
                  name="route_to"
                  value={formData.route_to}
                  onChange={handleInputChange}
                  disabled={hasBookings}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.route_to ? "border-red-500" : "border-gray-300"
                  } ${hasBookings ? "bg-gray-100 cursor-not-allowed" : ""}`}
                >
                  <option value="Kendari">Kendari</option>
                  <option value="Pulau Bokori">Pulau Bokori</option>
                </select>
                {hasBookings && (
                  <p className="text-sm text-gray-500 mt-1">
                    Rute tidak dapat diubah karena sudah ada pemesanan
                  </p>
                )}
                {errors.route_to && (
                  <p className="text-red-500 text-sm mt-1">{errors.route_to}</p>
                )}
              </div>
            </div>
          </div>

          {/* Schedule Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Informasi Jadwal
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Keberangkatan *
                </label>
                <input
                  type="date"
                  name="departure_date"
                  value={formData.departure_date}
                  onChange={handleInputChange}
                  disabled={hasBookings}
                  min={new Date().toISOString().split("T")[0]}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.departure_date ? "border-red-500" : "border-gray-300"
                  } ${hasBookings ? "bg-gray-100 cursor-not-allowed" : ""}`}
                />
                {hasBookings && (
                  <p className="text-sm text-gray-500 mt-1">
                    Tanggal tidak dapat diubah karena sudah ada pemesanan
                  </p>
                )}
                {errors.departure_date && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.departure_date}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Waktu Keberangkatan *
                </label>
                <select
                  name="departure_time"
                  value={formData.departure_time}
                  onChange={handleInputChange}
                  disabled={hasBookings}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.departure_time ? "border-red-500" : "border-gray-300"
                  } ${hasBookings ? "bg-gray-100 cursor-not-allowed" : ""}`}
                >
                  <option value="">Pilih waktu keberangkatan</option>
                  {availableTimes.length > 0 ? (
                    availableTimes.map((time, index) => (
                      <option key={index} value={time}>
                        {time}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="08:00">08:00</option>
                      <option value="10:00">10:00</option>
                      <option value="12:00">12:00</option>
                      <option value="14:00">14:00</option>
                      <option value="16:00">16:00</option>
                    </>
                  )}
                </select>
                {hasBookings && (
                  <p className="text-sm text-gray-500 mt-1">
                    Waktu tidak dapat diubah karena sudah ada pemesanan
                  </p>
                )}
                {errors.departure_time && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.departure_time}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Capacity and Price */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Kapasitas dan Harga
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kapasitas Penumpang *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min={
                    hasBookings
                      ? originalSchedule.capacity -
                        originalSchedule.available_seats
                      : "1"
                  }
                  max="200"
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.capacity ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {hasBookings && (
                  <p className="text-sm text-gray-500 mt-1">
                    Minimal{" "}
                    {originalSchedule.capacity -
                      originalSchedule.available_seats}{" "}
                    (sesuai jumlah pemesanan)
                  </p>
                )}
                {errors.capacity && (
                  <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Harga Tiket *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    Rp
                  </span>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="1000"
                    max="1000000"
                    step="1000"
                    className={`w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.price ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                </div>
                {formData.price && (
                  <p className="text-sm text-gray-600 mt-1">
                    {formatCurrency(formData.price)}
                  </p>
                )}
                {errors.price && (
                  <p className="text-red-500 text-sm mt-1">{errors.price}</p>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi (Opsional)
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Tambahkan deskripsi atau catatan khusus untuk jadwal ini..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate("/admin/schedules")}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FiX className="w-4 h-4 mr-2 inline" />
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave className="w-4 h-4 mr-2 inline" />
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSchedule;
