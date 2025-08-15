import React, { useState, useEffect } from "react";
import { X, Calendar, Clock, MapPin, Users, DollarSign } from "lucide-react";
import scheduleService from "../services/scheduleService";

const ScheduleForm = ({ schedule, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    departure_time: "",
    departure_date: "",
    route_from: "Kendari",
    route_to: "Pulau Bokori",
    capacity: 50,
    price: 25000,
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (schedule) {
      setFormData({
        departure_time: schedule.departure_time || "",
        departure_date: schedule.departure_date || "",
        route_from: schedule.route_from || "Kendari",
        route_to: schedule.route_to || "Pulau Bokori",
        capacity: schedule.capacity || 50,
        price: schedule.price || 25000,
        description: schedule.description || "",
      });
    }
  }, [schedule]);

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
      newErrors.capacity = "Kapasitas minimal 1 penumpang";
    } else if (formData.capacity > 200) {
      newErrors.capacity = "Kapasitas maksimal 200 penumpang";
    }

    if (!formData.price || formData.price < 0) {
      newErrors.price = "Harga tidak boleh negatif";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submit error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const availableRoutes = scheduleService.getAvailableRoutes();
  const availableTimes = scheduleService.getAvailableTimes();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {schedule ? "Edit Jadwal" : "Tambah Jadwal Baru"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Tanggal Keberangkatan
              </label>
              <input
                type="date"
                name="departure_date"
                value={formData.departure_date}
                onChange={handleChange}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.departure_date ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
              {errors.departure_date && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.departure_date}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                Waktu Keberangkatan
              </label>
              <select
                name="departure_time"
                value={formData.departure_time}
                onChange={handleChange}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.departure_time ? "border-red-500" : "border-gray-300"
                }`}
                required
              >
                <option value="">Pilih Waktu</option>
                {availableTimes.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              {errors.departure_time && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.departure_time}
                </p>
              )}
            </div>
          </div>

          {/* Routes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Rute Asal
              </label>
              <select
                name="route_from"
                value={formData.route_from}
                onChange={handleChange}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.route_from ? "border-red-500" : "border-gray-300"
                }`}
                required
              >
                {availableRoutes.map((route) => (
                  <option key={route} value={route}>
                    {route}
                  </option>
                ))}
              </select>
              {errors.route_from && (
                <p className="text-red-500 text-sm mt-1">{errors.route_from}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Rute Tujuan
              </label>
              <select
                name="route_to"
                value={formData.route_to}
                onChange={handleChange}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.route_to ? "border-red-500" : "border-gray-300"
                }`}
                required
              >
                {availableRoutes.map((route) => (
                  <option key={route} value={route}>
                    {route}
                  </option>
                ))}
              </select>
              {errors.route_to && (
                <p className="text-red-500 text-sm mt-1">{errors.route_to}</p>
              )}
            </div>
          </div>

          {/* Capacity and Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Users className="w-4 h-4 inline mr-1" />
                Kapasitas Penumpang
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="1"
                max="200"
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.capacity ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
              {errors.capacity && (
                <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1" />
                Harga Tiket (IDR)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="1000"
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.price ? "border-red-500" : "border-gray-300"
                }`}
                required
              />
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">{errors.price}</p>
              )}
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
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Tambahkan informasi tambahan tentang jadwal ini..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Menyimpan..." : schedule ? "Perbarui" : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleForm;
