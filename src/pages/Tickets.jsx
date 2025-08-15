import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import ticketService from "../services/ticketService";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiCreditCard,
  FiEye,
  FiX,
  FiRefreshCw,
  FiArrowRight,
  FiPhone,
  FiUser,
  FiTrash2,
  FiDownload,
} from "react-icons/fi";
import ConfirmModal from "../components/ConfirmModal";
import { useToast } from "../contexts/ToastContext";

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const location = useLocation();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    loadTickets();

    // Check for success message from booking
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message from location state
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await ticketService.getUserTickets();

      if (response.success) {
        setTickets(response.data || []);
      } else {
        setError(response.message || "Failed to load tickets");
      }
    } catch (err) {
      setError("Failed to load tickets");
      console.error("Tickets error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTicket = async (ticketId) => {
    if (!window.confirm("Are you sure you want to cancel this ticket?")) {
      return;
    }

    try {
      const response = await ticketService.cancelTicket(ticketId);

      if (response.success) {
        setSuccessMessage("Ticket cancelled successfully");
        loadTickets(); // Reload tickets
      } else {
        setError(response.message || "Failed to cancel ticket");
      }
    } catch (err) {
      setError("Failed to cancel ticket");
      console.error("Cancel ticket error:", err);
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
      cancelled: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const canCancelTicket = (ticket) => {
    return (
      ticket.ticket_status === "active" && ticket.payment_status !== "cancelled"
    );
  };

  const handleCancelClick = (ticket) => {
    setTicketToCancel(ticket);
    setShowCancelModal(true);
  };

  const cancelTicket = async (reason = "User requested cancellation") => {
    if (!ticketToCancel) return;

    try {
      setCancelling(ticketToCancel.id);
      setError("");

      const response = await ticketService.cancelTicket(
        ticketToCancel.id,
        reason
      );

      if (response.success) {
        showSuccess("Ticket cancelled successfully");
        loadTickets(); // Reload tickets
      } else {
        showError(response.message || "Failed to cancel ticket");
      }
    } catch (err) {
      showError(err.response?.data?.message || "Failed to cancel ticket");
      console.error("Cancel ticket error:", err);
    } finally {
      setCancelling(null);
      setShowCancelModal(false);
      setTicketToCancel(null);
    }
  };

  const handleDeleteClick = (ticket) => {
    setTicketToDelete(ticket);
    setShowDeleteModal(true);
  };

  const deleteTicket = async () => {
    if (!ticketToDelete) return;

    try {
      setDeleting(ticketToDelete.id);
      setError("");

      const response = await ticketService.deleteTicket(ticketToDelete.id);

      if (response.success) {
        showSuccess("Ticket deleted successfully");
        loadTickets(); // Reload tickets
      } else {
        showError(response.message || "Failed to delete ticket");
      }
    } catch (err) {
      showError(err.response?.data?.message || "Failed to delete ticket");
      console.error("Delete ticket error:", err);
    } finally {
      setDeleting(null);
      setShowDeleteModal(false);
      setTicketToDelete(null);
    }
  };

  const canDeleteTicket = (ticket) => {
    if (ticket.payment_status !== "cancelled") return false;

    // Check if ticket was cancelled more than 24 hours ago
    const cancelledAt = new Date(ticket.cancelled_at);
    const now = new Date();
    const hoursSinceCancellation = (now - cancelledAt) / (1000 * 60 * 60);

    return hoursSinceCancellation >= 24;
  };

  const handleDownloadTicket = async (ticket) => {
    try {
      const { downloadTicketImage } = await import(
        "../utils/ticketImageGenerator"
      );
      await downloadTicketImage(ticket);
      showSuccess("Ticket downloaded successfully!");
    } catch (err) {
      console.error("Download error:", err);
      showError("Failed to download ticket. Please try again.");
    }
  };

  return (
    <div className="space-y-6 p-3 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Tiket Saya
            </h1>
            <p className="text-gray-600">
              Lihat dan kelola pemesanan tiket ferry Anda
            </p>
          </div>
          <button
            onClick={loadTickets}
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

      {/* Tickets List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Tiket Anda ({tickets.length})
          </h2>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-12">
              <FiCreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Tidak ada tiket ditemukan
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Anda belum memesan tiket ferry apapun.
              </p>
              <div className="mt-6">
                <Link
                  to="/schedules"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Lihat Jadwal
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="pb-2 transition-shadow border-b-2 border-gray-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                      {/* Ticket Header */}
                      <div className="flex-col sm:flex-row space-y-4 items-center sm:space-x-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <FiCreditCard className="w-5 h-5 text-blue-600" />
                          <span className="font-mono text-sm font-medium text-gray-900">
                            {ticketService.formatTicketCode(ticket.ticket_code)}
                          </span>
                        </div>
                        <span
                          className={`inline-flex px-2 mr-4 sm:mr-0 py-1 text-xs font-medium rounded-full border ${getTicketStatusColor(
                            ticket.ticket_status
                          )}`}
                        >
                          {ticket.ticket_status}
                        </span>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(
                            ticket.payment_status
                          )}`}
                        >
                          {ticket.payment_status}
                        </span>
                      </div>

                      {/* Route */}
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <FiMapPin className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">
                            {ticket.schedule?.route_from}
                          </span>
                        </div>
                        <FiArrowRight className="w-4 h-4 text-gray-400" />
                        <div className="flex items-center space-x-2">
                          <FiMapPin className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">
                            {ticket.schedule?.route_to}
                          </span>
                        </div>
                      </div>

                      {/* Schedule Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                        <div className="flex items-center">
                          <FiCalendar className="w-4 h-4 mr-2" />
                          <span>
                            {formatDate(ticket.schedule?.departure_date)}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <FiClock className="w-4 h-4 mr-2" />
                          <span>{ticket.schedule?.departure_time}</span>
                        </div>
                        <div className="flex items-center">
                          <FiUsers className="w-4 h-4 mr-2" />
                          <span>
                            {ticket.passenger_count} penumpang
                          </span>
                        </div>
                        <div className="flex items-center">
                          <FiDollarSign className="w-4 h-4 mr-2" />
                          <span className="font-semibold">
                            {formatCurrency(ticket.total_price)}
                          </span>
                        </div>
                      </div>

                      {/* Passenger Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                        <div className="flex items-center">
                          <FiUser className="w-4 h-4 mr-2" />
                          <span>{ticket.passenger_name}</span>
                        </div>
                        <div className="flex items-center">
                          <FiPhone className="w-4 h-4 mr-2" />
                          <span>{ticket.passenger_phone}</span>
                        </div>
                      </div>

                      {/* Payment Method */}
                      {ticket.payment_method && (
                        <div className="mb-4">
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Metode Pembayaran:</span>
                            <span className="ml-2">
                              {ticket.payment_method === "qr_code" &&
                                "QR Code / E-Wallet"}
                              {ticket.payment_method === "bank_transfer" &&
                                "Transfer Bank"}
                              {ticket.payment_method === "cash_on_location" &&
                                "Bayar di Lokasi"}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Booking Date */}
                      <div className="text-xs text-gray-500 mb-4 lg:mb-0">
                        Dipesan pada {formatDateTime(ticket.booking_date)}
                      </div>
                    </div>

                    {/* Actions - Desktop (Right side) */}
                    <div className="hidden lg:flex flex-col space-y-2 ml-6">
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="inline-flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        <FiEye className="w-4 h-4 mr-2" />
                        Lihat Detail
                      </Link>

                      {/* Show Download button if payment is paid and ticket is not expired/cancelled */}
                      {ticket.payment_status === "paid" && 
                       ticket.ticket_status !== "expired" && 
                       ticket.ticket_status !== "cancelled" && (
                        <button
                          onClick={() => handleDownloadTicket(ticket)}
                          className="inline-flex items-center px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                          <FiDownload className="w-4 h-4 mr-2" />
                          Unduh Tiket
                        </button>
                      )}

                      {/* Show Cancel button if payment is not paid and ticket can be cancelled */}
                      {ticket.payment_status !== "paid" && canCancelTicket(ticket) && (
                        <button
                          onClick={() => handleCancelClick(ticket)}
                          disabled={cancelling === ticket.id}
                          className="inline-flex items-center px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {cancelling === ticket.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Membatalkan...
                            </>
                          ) : (
                            <>
                              <FiX className="w-4 h-4 mr-2" />
                              Batal
                            </>
                          )}
                        </button>
                      )}

                      {canDeleteTicket(ticket) && (
                        <button
                          onClick={() => handleDeleteClick(ticket)}
                          disabled={deleting === ticket.id}
                          className="inline-flex items-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleting === ticket.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Menghapus...
                            </>
                          ) : (
                            <>
                              <FiTrash2 className="w-4 h-4 mr-2" />
                              Hapus
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Actions - Mobile (Bottom) */}
                  <div className="lg:hidden mt-4 pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Details Button - Always visible */}
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="inline-flex items-center justify-center px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        <FiEye className="w-4 h-4 mr-2" />
                        Detail
                      </Link>

                      {/* Download Button - Only if payment is paid and ticket is not expired/cancelled */}
                      {ticket.payment_status === "paid" && 
                       ticket.ticket_status !== "expired" && 
                       ticket.ticket_status !== "cancelled" && (
                        <button
                          onClick={() => handleDownloadTicket(ticket)}
                          className="inline-flex items-center justify-center px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                          <FiDownload className="w-4 h-4 mr-2" />
                          Unduh Tiket
                        </button>
                      )}

                      {/* Cancel Button - Only if payment is not paid and ticket can be cancelled */}
                      {ticket.payment_status !== "paid" && canCancelTicket(ticket) && (
                        <button
                          onClick={() => handleCancelClick(ticket)}
                          disabled={cancelling === ticket.id}
                          className={`inline-flex items-center justify-center px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                            ticket.payment_status !== "paid"
                              ? "col-span-1"
                              : ""
                          }`}
                        >
                          {cancelling === ticket.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Membatalkan...
                            </>
                          ) : (
                            <>
                              <FiX className="w-4 h-4 mr-2" />
                              Batal
                            </>
                          )}
                        </button>
                      )}

                      {/* Delete Button */}
                      {canDeleteTicket(ticket) && (
                        <button
                          onClick={() => handleDeleteClick(ticket)}
                          disabled={deleting === ticket.id}
                          className={`inline-flex items-center justify-center px-3 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                            !(
                              ticket.ticket_status === "confirmed" ||
                              ticket.ticket_status === "used"
                            )
                              ? "col-span-1"
                              : ""
                          }`}
                        >
                          {deleting === ticket.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Menghapus...
                            </>
                          ) : (
                            <>
                              <FiTrash2 className="w-4 h-4 mr-2" />
                              Hapus
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {tickets.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Aksi Cepat
          </h2>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/schedules"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <FiCalendar className="w-4 h-4 mr-2" />
              Pesan Tiket Lain
            </Link>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => {
          setShowCancelModal(false);
          setTicketToCancel(null);
        }}
        onConfirm={cancelTicket}
        title="Batalkan Tiket"
        message={`Apakah Anda yakin ingin membatalkan tiket ${ticketToCancel?.ticket_code}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Batalkan Tiket"
        cancelText="Simpan Tiket"
        type="danger"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setTicketToDelete(null);
        }}
        onConfirm={deleteTicket}
        title="Hapus Tiket"
        message={`Apakah Anda yakin ingin menghapus permanen tiket ${ticketToDelete?.ticket_code}? Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data tiket dari database.`}
        confirmText="Hapus Permanen"
        cancelText="Simpan Tiket"
        type="danger"
      />
    </div>
  );
};

export default Tickets;
