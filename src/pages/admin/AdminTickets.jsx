import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ticketService from "../../services/ticketService";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../contexts/ToastContext";
import {
  FiCreditCard,
  FiUser,
  FiPhone,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiDollarSign,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiEye,
  FiX,
  FiCheck,
  FiArrowRight,
  FiDownload,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPayment, setFilterPayment] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [validating, setValidating] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await ticketService.getAllTickets();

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

  const handleValidateTicket = async (ticketId) => {
    if (!window.confirm("Are you sure you want to validate this ticket?")) {
      return;
    }

    try {
      setValidating(ticketId);
      const response = await ticketService.validateTicket(ticketId);

      if (response.success) {
        setSuccessMessage("Ticket validated successfully");
        loadTickets(); // Reload tickets
      } else {
        setError(response.message || "Failed to validate ticket");
      }
    } catch (err) {
      setError("Failed to validate ticket");
      console.error("Validate ticket error:", err);
    } finally {
      setValidating(null);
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
      const response = await ticketService.adminDeleteTicket(ticketToDelete.id);

      if (response.success) {
        showSuccess("Ticket deleted successfully");
        setTickets(tickets.filter((t) => t.id !== ticketToDelete.id));
      } else {
        showError(response.message || "Failed to delete ticket");
      }
    } catch (err) {
      showError("Failed to delete ticket");
      console.error("Delete ticket error:", err);
    } finally {
      setDeleting(null);
      setShowDeleteModal(false);
      setTicketToDelete(null);
    }
  };

  const canDeleteTicket = (ticket) => {
    // Allow deletion of expired tickets
    if (ticket.ticket_status === "expired") return true;
    
    // Allow deletion of cancelled tickets after 24 hours
    if (ticket.payment_status !== "cancelled") return false;

    if (!ticket.cancelled_at) return false;

    const cancelledDate = new Date(ticket.cancelled_at);
    const now = new Date();
    const hoursDiff = (now - cancelledDate) / (1000 * 60 * 60);

    return hoursDiff >= 24;
  };

  const hasDeletableTickets = () => {
    return tickets.some((ticket) => canDeleteTicket(ticket));
  };

  const handleBulkDeleteCancelled = async () => {
    const cancelledTickets = tickets.filter((ticket) =>
      canDeleteTicket(ticket)
    );

    if (cancelledTickets.length === 0) {
      showError("No cancelled tickets available for deletion");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete ${cancelledTickets.length} cancelled ticket(s)? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      const response = await ticketService.bulkDeleteCancelledTickets();

      if (response.success) {
        showSuccess(
          `Successfully deleted ${response.data.deletedCount} cancelled tickets`
        );
        loadTickets(); // Reload tickets
      } else {
        showError(response.message || "Failed to delete cancelled tickets");
      }
    } catch (err) {
      showError("Failed to delete cancelled tickets");
      console.error("Bulk delete error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportTickets = async () => {
    try {
      // This would typically export tickets to CSV or Excel
      setSuccessMessage("Export feature will be available soon");
    } catch (err) {
      setError("Failed to export tickets");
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
      year: "numeric",
      month: "short",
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
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      used: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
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

  const canValidateTicket = (ticket) => {
    return (
      ticket.ticket_status === "confirmed" && ticket.payment_status === "paid"
    );
  };

  // Filter tickets based on search and filters
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.passenger_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.passenger_phone.includes(searchTerm) ||
      ticket.ticket_code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      !filterStatus || ticket.ticket_status === filterStatus;
    const matchesPayment =
      !filterPayment || ticket.payment_status === filterPayment;

    const matchesDate =
      !filterDate || ticket.booking_date.startsWith(filterDate);

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTickets = filteredTickets.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterPayment, filterDate]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Calculate statistics
  const stats = {
    total: tickets.length,
    confirmed: tickets.filter((t) => t.ticket_status === "confirmed").length,
    pending: tickets.filter((t) => t.ticket_status === "pending").length,
    cancelled: tickets.filter((t) => t.ticket_status === "cancelled").length,
    revenue: tickets
      .filter((t) => t.payment_status === "paid")
      .reduce((sum, t) => sum + t.total_price, 0),
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Manage Tickets
            </h1>
            <p className="text-gray-600">
              View and manage all ferry ticket bookings
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBulkDeleteCancelled}
              disabled={loading || !hasDeletableTickets()}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Delete expired tickets and cancelled tickets (older than 24 hours)"
            >
              <FiTrash2 className="w-4 h-4 mr-2" />
              Cleanup Tickets
            </button>
            <button
              onClick={handleExportTickets}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <FiDownload className="w-4 h-4 mr-2" />
              Export
            </button>
            <button
              onClick={loadTickets}
              disabled={loading}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
            >
              <FiRefreshCw
                className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiCreditCard className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiCheck className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Confirmed</p>
              <p className="text-xl font-bold text-gray-900">
                {stats.confirmed}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiClock className="w-8 h-8 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-xl font-bold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiX className="w-8 h-8 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Cancelled</p>
              <p className="text-xl font-bold text-gray-900">
                {stats.cancelled}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiDollarSign className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Revenue</p>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(stats.revenue)}
              </p>
            </div>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
              <option value="used">Used</option>
            </select>
          </div>

          {/* Payment Filter */}
          <div className="relative">
            <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="">All Payments</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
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
            />
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Tickets ({filteredTickets.length})
            </h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Show:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span className="text-sm text-gray-600">per page</span>
              </div>
              {filteredTickets.length > 0 && (
                <span className="text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredTickets.length)} of {filteredTickets.length}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : paginatedTickets.length === 0 ? (
            <div className="text-center py-12">
              <FiCreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {tickets.length === 0
                  ? "No tickets found"
                  : "No tickets match your filters"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {tickets.length === 0
                  ? "Tickets will appear here when customers make bookings."
                  : "Try adjusting your search or filter criteria."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ticket
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Passenger
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Route
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Schedule
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedTickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiCreditCard className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900 font-mono">
                              {ticketService.formatTicketCode(
                                ticket.ticket_code
                              )}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDateTime(ticket.booking_date)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiUser className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {ticket.passenger_name}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <FiPhone className="w-3 h-3 mr-1" />
                              {ticket.passenger_phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiMapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm text-gray-900">
                              {ticket.schedule?.route_from}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <FiArrowRight className="w-3 h-3 mx-1" />
                              {ticket.schedule?.route_to}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="flex items-center text-sm text-gray-900">
                            <FiCalendar className="w-4 h-4 mr-1" />
                            {formatDate(ticket.schedule?.departure_date)}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <FiClock className="w-4 h-4 mr-1" />
                            {ticket.schedule?.departure_time}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(ticket.total_price)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {ticket.passenger_count} pax
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTicketStatusColor(
                              ticket.ticket_status
                            )}`}
                          >
                            {ticket.ticket_status}
                          </span>
                          <br />
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(
                              ticket.payment_status
                            )}`}
                          >
                            {ticket.payment_status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/admin/tickets/${ticket.id}`}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="View Details"
                          >
                            <FiEye className="w-4 h-4" />
                          </Link>
                          {canValidateTicket(ticket) && (
                            <button
                              onClick={() => handleValidateTicket(ticket.id)}
                              disabled={validating === ticket.id}
                              className="text-green-600 hover:text-green-900 p-1 disabled:opacity-50"
                              title="Validate Ticket"
                            >
                              <FiCheck className="w-4 h-4" />
                            </button>
                          )}
                          {canDeleteTicket(ticket) && (
                            <button
                              onClick={() => handleDeleteClick(ticket)}
                              disabled={deleting === ticket.id}
                              className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50"
                              title={`Delete ${ticket.ticket_status === 'expired' ? 'Expired' : 'Cancelled'} Ticket`}
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredTickets.length)} of {filteredTickets.length} results
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        // Show first page, last page, current page, and pages around current
                        return page === 1 || 
                               page === totalPages || 
                               (page >= currentPage - 1 && page <= currentPage + 1);
                      })
                      .map((page, index, array) => {
                        // Add ellipsis if there's a gap
                        const showEllipsisBefore = index > 0 && array[index - 1] < page - 1;
                        return (
                          <React.Fragment key={page}>
                            {showEllipsisBefore && (
                              <span className="px-3 py-2 text-gray-500">...</span>
                            )}
                            <button
                              onClick={() => handlePageChange(page)}
                              className={`inline-flex items-center px-3 py-2 border text-sm font-medium rounded-md ${
                                currentPage === page
                                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          </React.Fragment>
                        );
                      })
                    }
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <FiChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setTicketToDelete(null);
        }}
        onConfirm={deleteTicket}
        title={`Delete ${ticketToDelete?.ticket_status === 'expired' ? 'Expired' : 'Cancelled'} Ticket`}
        message={`Are you sure you want to permanently delete ticket ${ticketToDelete?.ticket_code}? This action cannot be undone.`}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700 text-white"
        isLoading={deleting === ticketToDelete?.id}
      />
    </div>
  );
};

export default AdminTickets;
