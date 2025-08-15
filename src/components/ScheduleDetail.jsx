import React from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Info,
} from "lucide-react";

const ScheduleDetail = ({ schedule, onClose, isModal = true }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (time) => {
    return time.slice(0, 5);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { bg: "bg-green-100", text: "text-green-800", label: "Aktif" },
      cancelled: {
        bg: "bg-red-100",
        text: "text-red-800",
        label: "Dibatalkan",
      },
      completed: { bg: "bg-gray-100", text: "text-gray-800", label: "Selesai" },
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    );
  };

  const getOccupancyColor = (percentage) => {
    if (percentage >= 80) return "text-red-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-green-600";
  };

  const occupancyPercentage =
    ((schedule.capacity - schedule.available_seats) / schedule.capacity) * 100;

  return (
    <div className={isModal ? "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" : ""}>
      <div className={isModal ? "bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" : "w-full"}>
        {/* Header */}
        {isModal && (
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">
              Detail Jadwal Ferry
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status and Route */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {schedule.route_from} → {schedule.route_to}
              </h3>
              {getStatusBadge(schedule.status)}
            </div>
          </div>

          {/* Schedule Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-blue-600 font-medium">
                    Tanggal Keberangkatan
                  </p>
                  <p className="text-lg font-semibold text-blue-900">
                    {formatDate(schedule.departure_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <Clock className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-green-600 font-medium">
                    Waktu Keberangkatan
                  </p>
                  <p className="text-lg font-semibold text-green-900">
                    {formatTime(schedule.departure_time)} WIT
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm text-purple-600 font-medium">
                    Harga Tiket
                  </p>
                  <p className="text-lg font-semibold text-purple-900">
                    {formatCurrency(schedule.price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg">
                <Users className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-orange-600 font-medium">
                    Kapasitas
                  </p>
                  <p className="text-lg font-semibold text-orange-900">
                    {schedule.capacity} penumpang
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Occupancy Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">
              Informasi Okupansi
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {schedule.total_booked || 0}
                </p>
                <p className="text-sm text-gray-600">Kursi Terpesan</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {schedule.available_seats}
                </p>
                <p className="text-sm text-gray-600">Kursi Tersedia</p>
              </div>
              <div className="text-center">
                <p
                  className={`text-2xl font-bold ${getOccupancyColor(
                    occupancyPercentage
                  )}`}
                >
                  {occupancyPercentage.toFixed(0)}%
                </p>
                <p className="text-sm text-gray-600">Okupansi</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    occupancyPercentage >= 80
                      ? "bg-red-500"
                      : occupancyPercentage >= 60
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                  style={{ width: `${occupancyPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Description */}
          {schedule.description && (
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">
                    Deskripsi
                  </h4>
                  <p className="text-blue-800">{schedule.description}</p>
                </div>
              </div>
            </div>
          )}

          {/* Booking Warning */}
          {schedule.total_booked > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-1">
                    Perhatian
                  </h4>
                  <p className="text-yellow-800">
                    Jadwal ini sudah memiliki{" "}
                    <strong>{schedule.total_booked}</strong> booking. Perubahan
                    atau penghapusan jadwal mungkin tidak dapat dilakukan.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <p className="font-medium">Dibuat pada:</p>
                <p>{new Date(schedule.created_at).toLocaleString("id-ID")}</p>
              </div>
              <div>
                <p className="font-medium">Terakhir diperbarui:</p>
                <p>{new Date(schedule.updated_at).toLocaleString("id-ID")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        {isModal && (
          <div className="flex justify-end p-6 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleDetail;
