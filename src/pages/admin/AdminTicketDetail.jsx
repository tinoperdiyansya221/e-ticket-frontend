import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import ticketService from "../../services/ticketService";
import { useToast } from "../../contexts/ToastContext";
import {
  FiArrowLeft,
  FiUser,
  FiPhone,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiDollarSign,
  FiCreditCard,
  FiCheck,
  FiX,
  FiEye,
  FiDownload,
  FiRefreshCw,
} from "react-icons/fi";

// Add API base URL constant
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://148.230.99.235:5000/api";
const BASE_URL = API_BASE_URL.replace("/api", "");

const AdminTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [showPaymentProof, setShowPaymentProof] = useState(false);

  useEffect(() => {
    fetchTicketDetail();
  }, [id]);

  const fetchTicketDetail = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await ticketService.getTicketById(id);
      setTicket(response.data);
    } catch (error) {
      console.error("Error fetching ticket detail:", error);
      setError("Failed to load ticket details");
      showToast("Failed to load ticket details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePaymentStatus = async (newStatus) => {
    try {
      setUpdating(true);
      await ticketService.adminUpdatePaymentStatus(id, newStatus);
      showSuccess(`Payment status updated to ${newStatus}`);
      fetchTicketDetail(); // Refresh data
    } catch (error) {
      console.error("Error updating payment status:", error);
      showError("Failed to update payment status");
    } finally {
      setUpdating(false);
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
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "used":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">Loading ticket details...</span>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Ticket Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            {error || "The requested ticket could not be found."}
          </p>
          <Link
            to="/admin/tickets"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            Back to Tickets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-200 py-8 p">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/admin/tickets"
                className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <FiArrowLeft className="w-5 h-5 mr-2" />
                Back to Tickets
              </Link>
            </div>
            <button
              onClick={fetchTicketDetail}
              className="inline-flex items-center px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
          </div>
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Ticket Details -{" "}
              {ticketService.formatTicketCode(ticket.ticket_code)}
            </h1>
            <p className="text-gray-600 mt-1">
              Manage ticket verification and payment status
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Ticket Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <FiCreditCard className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Ticket Code</p>
                    <p className="font-medium text-gray-900 font-mono">
                      {ticketService.formatTicketCode(ticket.ticket_code)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FiCalendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Booking Date</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(ticket.booking_date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTicketStatusColor(
                        ticket.ticket_status
                      )}`}
                    >
                      {ticket.ticket_status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket Status</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(
                        ticket.payment_status
                      )}`}
                    >
                      {ticket.payment_status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment Status</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Passenger Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Passenger Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <FiUser className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium text-gray-900">
                      {ticket.passenger_name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FiPhone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium text-gray-900">
                      {ticket.passenger_phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Information */}
            {ticket.schedule && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Schedule Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <FiMapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Route</p>
                      <p className="font-medium text-gray-900">
                        {ticket.schedule.route_from} →{" "}
                        {ticket.schedule.route_to}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FiCalendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Departure Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(ticket.schedule.departure_date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FiClock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Departure Time</p>
                      <p className="font-medium text-gray-900">
                        {ticket.schedule.departure_time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FiDollarSign className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Price per Ticket</p>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(ticket.schedule.price)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Payment Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <FiDollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(ticket.total_price)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FiCreditCard className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Payment Method</p>
                    <p className="font-medium text-gray-900">
                      {ticket.payment_method || "Bank Transfer"}
                    </p>
                  </div>
                </div>
                {ticket.payment_proof && (
                  <div className="md:col-span-2">
                    <div className="flex items-center space-x-3 mb-2">
                      <FiEye className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Payment Proof</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPaymentProof(true)}
                      className="inline-flex items-center px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                    >
                      <FiEye className="w-4 h-4 mr-2" />
                      View Payment Proof
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Payment Status Actions */}
            {ticket.payment_status === "pending" && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Payment Verification
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Review the payment proof and update the payment status
                  accordingly.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={() => handleUpdatePaymentStatus("paid")}
                    disabled={updating}
                    className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiCheck className="w-4 h-4 mr-2" />
                    {updating ? "Updating..." : "Mark as Paid"}
                  </button>
                  <button
                    onClick={() => handleUpdatePaymentStatus("failed")}
                    disabled={updating}
                    className="w-full inline-flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiX className="w-4 h-4 mr-2" />
                    {updating ? "Updating..." : "Mark as Failed"}
                  </button>
                </div>
              </div>
            )}

            {/* QR Code */}
            {ticket.qr_code && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  QR Code
                </h3>
                <div className="text-center">
                  <img
                    src={ticket.qr_code}
                    alt="Ticket QR Code"
                    className="mx-auto mb-4 border border-gray-200 rounded"
                    style={{ maxWidth: "200px", height: "auto" }}
                  />
                  <p className="text-sm text-gray-600">
                    Scan this QR code for boarding verification
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Proof Modal */}
      {showPaymentProof && ticket.payment_proof && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Payment Proof -{" "}
                {ticketService.formatTicketCode(ticket.ticket_code)}
              </h3>
              <button
                onClick={() => setShowPaymentProof(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4">
              <img
                src={`http://148.230.99.235:5000${ticket.payment_proof}`}
                alt="Payment Proof"
                className="max-w-full h-auto mx-auto"
              />
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowPaymentProof(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <a
                href={`http://148.230.99.235:5000/api/tickets/${ticket.id}/upload-payment-proof ${ticket.payment_proof}`}
                download={`payment-proof-${ticket.ticket_code}.jpg`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FiDownload className="w-4 h-4 mr-2" />
                Download
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTicketDetail;
