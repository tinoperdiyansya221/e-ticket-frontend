import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ticketService from "../services/ticketService";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiCreditCard,
  FiUser,
  FiPhone,
  FiMail,
  FiDownload,
  FiX,
  FiArrowRight,
  FiRefreshCw,
} from "react-icons/fi";

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    loadTicketDetail();
  }, [id]);

  const loadTicketDetail = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await ticketService.getTicketById(id);

      if (response.success) {
        setTicket(response.data);
      } else {
        setError(response.message || "Gagal memuat detail tiket");
      }
    } catch (err) {
      setError("Gagal memuat detail tiket");
      console.error("Error detail tiket:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTicket = async () => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin membatalkan tiket ini? Tindakan ini tidak dapat dibatalkan."
      )
    ) {
      return;
    }

    try {
      setCancelling(true);
      const response = await ticketService.cancelTicket(id);

      if (response.success) {
        setSuccessMessage("Tiket berhasil dibatalkan");
        loadTicketDetail(); // Reload ticket details
      } else {
        setError(response.message || "Gagal membatalkan tiket");
      }
    } catch (err) {
      setError("Gagal membatalkan tiket");
      console.error("Error pembatalan tiket:", err);
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadTicket = async () => {
    try {
      const { downloadTicketImage } = await import(
        "../utils/ticketImageGenerator"
      );
      await downloadTicketImage(ticket);
      setSuccessMessage("Tiket berhasil diunduh!");
    } catch (err) {
      console.error("Download error:", err);
      setError("Gagal mengunduh tiket. Silakan coba lagi.");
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

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTicketStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
      used: "bg-blue-100 text-blue-800 border-blue-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      refunded: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const canCancelTicket = (ticket) => {
    return (
      ticket &&
      (ticket.ticket_status === "pending" ||
        ticket.ticket_status === "confirmed")
    );
  };

  const getQRCodeUrl = (ticketCode) => {
    return ticketService.getQRCodeUrl(ticketCode);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
          <div className="mt-4">
            <Link
              to="/tickets"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <FiArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Tiket
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-0 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/tickets"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5 mr-2" />
            Kembali ke Tiket
          </Link>
        </div>
        <button
          onClick={loadTicketDetail}
          disabled={loading}
          className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
        >
          <FiRefreshCw
            className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Perbarui
        </button>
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

      {ticket && (
        <>
          {/* Ticket Card */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Ticket Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold mb-2">Tiket Kapal Ferry</h1>
                  <div className="flex items-center space-x-2">
                    <FiCreditCard className="w-5 h-5" />
                    <span className="font-mono text-lg font-medium">
                      {ticketService.formatTicketCode(ticket.ticket_code)}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex space-x-2 mb-2">
                    <span
                      className={`inline-flex px-3 py-1 text-sm font-medium rounded-full border bg-white ${getTicketStatusColor(
                        ticket.ticket_status
                      )
                        .replace("bg-", "text-")
                        .replace("text-", "text-")}`}
                    >
                      {ticket.ticket_status}
                    </span>
                  </div>
                  <span
                    className={`inline-flex px-3 py-1 text-sm font-medium rounded-full bg-white ${getPaymentStatusColor(
                      ticket.payment_status
                    )
                      .replace("bg-", "text-")
                      .replace("text-", "text-")}`}
                  >
                    {ticket.payment_status}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              {/* Route Information */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Informasi Rute
                </h2>
                <div className="flex items-center justify-center space-x-6 p-6 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-2">
                      <FiMapPin className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">
                      {ticket.schedule?.route_from}
                    </h3>
                    <p className="text-sm text-gray-600">Keberangkatan</p>
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <div className="flex items-center space-x-2">
                      <div className="h-px bg-gray-300 flex-1"></div>
                      <FiArrowRight className="w-6 h-6 text-gray-400" />
                      <div className="h-px bg-gray-300 flex-1"></div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-2">
                      <FiMapPin className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">
                      {ticket.schedule?.route_to}
                    </h3>
                    <p className="text-sm text-gray-600">Kedatangan</p>
                  </div>
                </div>
              </div>

              {/* Schedule Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Detail Jadwal
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <FiCalendar className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Tanggal Keberangkatan</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(ticket.schedule?.departure_date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Waktu Keberangkatan</p>
                        <p className="font-medium text-gray-900">
                          {ticket.schedule?.departure_time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <FiUsers className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Penumpang</p>
                        <p className="font-medium text-gray-900">
                          {ticket.passenger_count} penumpang
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Informasi Penumpang
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <FiUser className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Nama</p>
                        <p className="font-medium text-gray-900">
                          {ticket.passenger_name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Telepon</p>
                        <p className="font-medium text-gray-900">
                          {ticket.passenger_phone}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <FiDollarSign className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Total Harga</p>
                        <p className="font-bold text-lg text-gray-900">
                          {formatCurrency(ticket.total_price)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="text-center mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Kode QR
                </h3>
                <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                  <img
                    src={getQRCodeUrl(ticket.qr_code)}
                    alt="Ticket QR Code"
                    className="w-32 h-32 mx-auto"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                  <div
                    className="w-32 h-32 mx-auto bg-gray-100 rounded flex items-center justify-center"
                    style={{ display: "none" }}
                  >
                    <span className="text-gray-500 text-sm">Kode QR</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Tunjukkan kode QR ini di terminal kapal ferry
                </p>
              </div>

              {/* Booking Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informasi Pemesanan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Tanggal Pemesanan</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(ticket.booking_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">ID Tiket</p>
                    <p className="font-medium text-gray-900 font-mono">
                      {ticket.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Aksi</h2>
            <div className="flex flex-wrap gap-4">
              {/* Show Download button only if payment is paid and ticket is not expired/cancelled */}
              {ticket?.payment_status === "paid" && 
               ticket?.ticket_status !== "expired" && 
               ticket?.ticket_status !== "cancelled" && (
                <button
                  onClick={handleDownloadTicket}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  <FiDownload className="w-4 h-4 mr-2" />
                  Unduh Tiket
                </button>
              )}

              {/* Show Cancel button only if payment is not paid and ticket can be cancelled */}
              {ticket?.payment_status !== "paid" && canCancelTicket(ticket) && (
                <button
                  onClick={handleCancelTicket}
                  disabled={cancelling}
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  <FiX className="w-4 h-4 mr-2" />
                  {cancelling ? "Membatalkan..." : "Batalkan Tiket"}
                </button>
              )}

              <Link
                to="/schedules"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                <FiCalendar className="w-4 h-4 mr-2" />
                Pesan Tiket Lain
              </Link>
            </div>
          </div>

          {/* Important Notes */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-3">
              Catatan Penting
            </h3>
            <ul className="text-sm text-yellow-700 space-y-2">
              <li>
                • Harap tiba di terminal kapal ferry setidaknya 30 menit sebelum
                keberangkatan
              </li>
              <li>
                • Bawa identitas yang valid yang sesuai dengan nama penumpang pada
                tiket ini
              </li>
              <li>• Tunjukkan kode QR ini kepada petugas kapal ferry untuk naik</li>
              <li>
                • Tiket tidak dapat dipindahtangankan dan tidak dapat dikembalikan setelah
                keberangkatan
              </li>
              <li>
                • Hubungi layanan pelanggan jika Anda perlu melakukan perubahan pada
                pemesanan Anda
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
};

export default TicketDetail;
