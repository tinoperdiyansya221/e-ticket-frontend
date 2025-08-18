import React, { useState, useEffect } from "react";
import {
  FiCheck,
  FiX,
  FiEye,
  FiClock,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import ticketService from "../../services/ticketService";

const PaymentVerification = () => {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [selectedPayments, setSelectedPayments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    paymentMethod: "all",
    dateRange: "all",
    searchTerm: "",
  });

  useEffect(() => {
    loadPendingPayments();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [pendingPayments, filters]);

  const applyFilters = () => {
    let filtered = [...pendingPayments];

    // Filter by payment method
    if (filters.paymentMethod !== "all") {
      filtered = filtered.filter(
        (payment) => payment.payment_method === filters.paymentMethod
      );
    }

    // Filter by date range
    if (filters.dateRange !== "all") {
      const now = new Date();
      const filterDate = new Date();

      switch (filters.dateRange) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(
            (payment) => new Date(payment.booking_date) >= filterDate
          );
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(
            (payment) => new Date(payment.booking_date) >= filterDate
          );
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(
            (payment) => new Date(payment.booking_date) >= filterDate
          );
          break;
      }
    }

    // Filter by search term
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (payment) =>
          payment.ticket_code.toLowerCase().includes(searchLower) ||
          payment.user?.name.toLowerCase().includes(searchLower) ||
          payment.user?.phone.includes(filters.searchTerm)
      );
    }

    setFilteredPayments(filtered);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const handleSelectPayment = (paymentId) => {
    setSelectedPayments((prev) => {
      if (prev.includes(paymentId)) {
        return prev.filter((id) => id !== paymentId);
      } else {
        return [...prev, paymentId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedPayments.length === filteredPayments.length) {
      setSelectedPayments([]);
    } else {
      setSelectedPayments(filteredPayments.map((payment) => payment.id));
    }
  };

  const handleBulkVerify = async (status) => {
    if (selectedPayments.length === 0) {
      alert("Pilih pembayaran yang ingin diverifikasi");
      return;
    }

    if (
      !confirm(
        `Apakah Anda yakin ingin ${
          status === "paid" ? "memverifikasi" : "menolak"
        } ${selectedPayments.length} pembayaran?`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      const promises = selectedPayments.map((paymentId) =>
        ticketService.adminUpdatePaymentStatus(paymentId, status)
      );

      await Promise.all(promises);

      loadPendingPayments();
      setSelectedPayments([]);
      alert(
        `Berhasil ${status === "paid" ? "memverifikasi" : "menolak"} ${
          selectedPayments.length
        } pembayaran`
      );
    } catch (error) {
      console.error("Bulk verify error:", error);
      setError(
        `Gagal ${status === "paid" ? "memverifikasi" : "menolak"} pembayaran`
      );
    } finally {
      setLoading(false);
    }
  };

  const loadPendingPayments = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await ticketService.getPendingPayments();
      if (response.success) {
        setPendingPayments(response.data || []);
      }
    } catch (error) {
      console.error("Load pending payments error:", error);
      setError("Gagal memuat data pembayaran pending");
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (ticketId, status) => {
    try {
      const response = await ticketService.adminUpdatePaymentStatus(
        ticketId,
        status
      );
      if (response.success) {
        // Close modal and clear selected payment first
        setShowModal(false);
        setSelectedPayment(null);
        // Then reload data
        await loadPendingPayments();
        // Show success message
        alert(
          `Pembayaran berhasil ${
            status === "paid" ? "diverifikasi" : "ditolak"
          }`
        );
      }
    } catch (error) {
      console.error("Verify payment error:", error);
      setError("Gagal memverifikasi pembayaran");
    }
  };

  const getPaymentMethodDisplay = (paymentMethod) => {
    switch (paymentMethod) {
      case "qris":
        return "QRIS";
      case "bank_transfer":
        return "Transfer Bank";
      case "cash_on_location":
        return "Bayar di Tempat";
      default:
        return paymentMethod || "Tidak diketahui";
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Verifikasi Pembayaran
        </h1>
        <div className="text-sm text-gray-600">
          Total Pending: {pendingPayments.length} | Filtered:{" "}
          {filteredPayments.length}
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Filter & Pencarian
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cari Tiket/Nama/Telepon
            </label>
            <input
              type="text"
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange("searchTerm", e.target.value)}
              placeholder="Masukkan kata kunci..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Payment Method Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Metode Pembayaran
            </label>
            <select
              value={filters.paymentMethod}
              onChange={(e) =>
                handleFilterChange("paymentMethod", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Semua Metode</option>
              <option value="qr_code">QR Code</option>
              <option value="bank_transfer">Transfer Bank</option>
              <option value="cash_on_location">Bayar di Tempat</option>
            </select>
          </div>

          {/* Date Range Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rentang Waktu
            </label>
            <select
              value={filters.dateRange}
              onChange={(e) => handleFilterChange("dateRange", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Semua Waktu</option>
              <option value="today">Hari Ini</option>
              <option value="week">7 Hari Terakhir</option>
              <option value="month">30 Hari Terakhir</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={() =>
                setFilters({
                  paymentMethod: "all",
                  dateRange: "all",
                  searchTerm: "",
                })
              }
              className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedPayments.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-blue-800 font-medium">
              {selectedPayments.length} pembayaran dipilih
            </span>
            <div className="space-x-2">
              <button
                onClick={() => handleBulkVerify("paid")}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Verifikasi Semua
              </button>
              <button
                onClick={() => handleBulkVerify("rejected")}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Tolak Semua
              </button>
              <button
                onClick={() => setSelectedPayments([])}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                Batal Pilih
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {filteredPayments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <FiCheck className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {pendingPayments.length === 0
              ? "Tidak ada pembayaran pending"
              : "Tidak ada hasil yang sesuai filter"}
          </h3>
          <p className="text-gray-500">
            {pendingPayments.length === 0
              ? "Semua pembayaran telah diverifikasi"
              : "Coba ubah filter pencarian Anda"}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  <input
                    type="checkbox"
                    checked={
                      selectedPayments.length === filteredPayments.length &&
                      filteredPayments.length > 0
                    }
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Kode Tiket
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Penumpang
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Jumlah Penumpang
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total Harga
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Metode Pembayaran
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tanggal Booking
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((ticket) => (
                <tr
                  key={ticket.id}
                  className={
                    selectedPayments.includes(ticket.id) ? "bg-blue-50" : ""
                  }
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedPayments.includes(ticket.id)}
                      onChange={() => handleSelectPayment(ticket.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {ticket.ticket_code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {ticket.passenger_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {ticket.passenger_count} orang
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(ticket.total_price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {getPaymentMethodDisplay(ticket.payment_method)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {ticket.booking_date
                      ? new Date(ticket.booking_date).toLocaleDateString(
                          "id-ID"
                        )
                      : "Tanggal tidak tersedia"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => {
                        setSelectedPayment(ticket);
                        setShowModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded"
                      title="Lihat Detail"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => verifyPayment(ticket.id, "paid")}
                      className="text-green-600 hover:text-green-900 p-1 rounded"
                      title="Verifikasi Pembayaran"
                    >
                      <FiCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => verifyPayment(ticket.id, "failed")}
                      className="text-red-600 hover:text-red-900 p-1 rounded"
                      title="Tolak Pembayaran"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detail Pembayaran */}
      {showModal && selectedPayment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-6 border w-full max-w-3xl shadow-lg rounded-md bg-white">
            <div className="my-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Detail Pembayaran
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Kode Tiket
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedPayment.ticket_code}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Penumpang
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedPayment.passenger_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nomor Telepon
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedPayment.passenger_phone}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Jumlah Penumpang
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedPayment.passenger_count} orang
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Total Harga
                  </label>
                  <p className="text-sm text-gray-900 font-semibold">
                    {formatCurrency(selectedPayment.total_price)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Metode Pembayaran
                  </label>
                  <p className="text-sm text-gray-900">
                    {getPaymentMethodDisplay(selectedPayment.payment_method)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Tanggal Booking
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedPayment.booking_date
                      ? new Date(selectedPayment.booking_date).toLocaleString(
                          "id-ID"
                        )
                      : "Tanggal tidak tersedia"}
                  </p>
                </div>
              </div>
              {selectedPayment.payment_proof && (
                <div className="md:col-span-2 mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bukti Transfer
                  </label>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <img
                      src={`https://e-ticket.duckdns.org${selectedPayment.payment_proof}`}
                      alt="Bukti Transfer"
                      className="max-w-full h-auto max-h-80 mx-auto rounded"
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.nextSibling.style.display = "block";
                      }}
                    />
                    <div className="text-center text-gray-500 text-sm hidden">
                      Gambar tidak dapat dimuat
                    </div>
                  </div>
                  <div className="mt-3">
                    <a
                      href={`https://e-ticket.duckdns.org${selectedPayment.payment_proof}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      <FiEye className="w-4 h-4 mr-1" />
                      Lihat Gambar Penuh
                    </a>
                  </div>
                </div>
              )}
              <div className="flex justify-between mt-8 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Tutup
                </button>
                <div className="space-x-2">
                  <button
                    onClick={() => verifyPayment(selectedPayment.id, "paid")}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Verifikasi
                  </button>
                  <button
                    onClick={() => verifyPayment(selectedPayment.id, "failed")}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentVerification;
