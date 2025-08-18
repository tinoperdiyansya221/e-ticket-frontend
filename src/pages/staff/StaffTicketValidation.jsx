import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import ticketService from "../../services/ticketService";
import { useToast } from "../../contexts/ToastContext";
import {
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiSearch,
  FiMapPin,
  FiClock,
  FiUser,
  FiCreditCard,
  FiX,
  FiBarChart,
  FiList,
  FiFilter,
  FiCamera,
  FiAlertTriangle,
  FiEye,
} from "react-icons/fi";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmDialog from "../../components/ConfirmDialog";

const StaffTicketValidation = () => {
  const { showSuccess, showError, showWarning } = useToast();
  const [manualTicketCode, setManualTicketCode] = useState("");
  const [validatedTicket, setValidatedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingValidation, setPendingValidation] = useState(null);
  const [scanner, setScanner] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [testingCamera, setTestingCamera] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const html5QrCodeRef = useRef(null);
  const [todayTickets, setTodayTickets] = useState([]);
  const [stats, setStats] = useState({
    todayValidated: 0,
    todayTickets: 0,
    pendingValidation: 0,
    totalValidatedByStaff: 0,
  });
  const [filters, setFilters] = useState({
    status: "all",
    page: 1,
    limit: 10,
  });
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCashPayment, setShowCashPayment] = useState(false);
  const [cashPaymentTicket, setCashPaymentTicket] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    loadTodayTickets();
  }, [filters]);

  // useEffect untuk menangani scanner
  useEffect(() => {
    if (showScannerModal && isScanning) {
      const timer = setTimeout(async () => {
        try {
          await startScanner();
        } catch (error) {
          console.error("Error starting scanner:", error);
          showError("Gagal memulai pemindai QR");
          setIsScanning(false);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [showScannerModal, isScanning]);

  // Cleanup scanner on component unmount
  useEffect(() => {
    return () => {
      closeScannerModal();
    };
  }, []);

  // Fungsi untuk meminta izin kamera
  const requestCameraPermission = async () => {
    try {
      setTestingCamera(true);

      // Cek apakah browser mendukung getUserMedia
      if (!navigator || !navigator.mediaDevices) {
        throw new Error("Browser tidak mendukung akses kamera");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ video: true });

      // Hentikan stream setelah test
      stream.getTracks().forEach((track) => track.stop());

      setCameraPermission("granted");
      return true;
    } catch (error) {
      console.error("Camera permission error:", error);
      setCameraPermission("denied");

      if (error.name === "NotAllowedError") {
        showError(
          "Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser."
        );
      } else if (error.name === "NotFoundError") {
        showError("Kamera tidak ditemukan pada perangkat ini.");
      } else {
        showError("Gagal mengakses kamera: " + error.message);
      }
      return false;
    } finally {
      setTestingCamera(false);
    }
  };

  // Fungsi untuk membuka modal scanner
  const openScannerModal = async () => {
    // Cek dukungan browser
    if (
      !navigator ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      showError(
        "Browser Anda tidak mendukung akses kamera. Silakan gunakan browser yang lebih baru seperti Chrome, Firefox, atau Safari."
      );
      return;
    }

    // Cek protokol HTTPS (kecuali localhost dan IP lokal)
    const isLocalhost = location.hostname === "localhost" || 
                       location.hostname === "127.0.0.1" ||
                       location.hostname.startsWith("192.168.") ||
                       location.hostname.startsWith("10.") ||
                       location.hostname.startsWith("172.");
    
    if (location.protocol !== "https:" && !isLocalhost) {
      showError(
        `Akses kamera memerlukan koneksi HTTPS untuk keamanan. Saat ini menggunakan ${location.protocol}//${location.hostname}. \n\nSolusi:\n1. Gunakan HTTPS: https://${location.hostname}\n2. Atau akses melalui localhost untuk development\n\nIni adalah persyaratan keamanan browser modern.`
      );
      return;
    }

    const hasPermission = await requestCameraPermission();
    if (hasPermission) {
      setShowScannerModal(true);
      setIsScanning(true);
    }
  };

  // Fungsi untuk memulai scanner
  const startScanner = async () => {
    try {
      // Stop any existing scanner first
      await stopScannerInternal();

      // Reset scan protection
      setHasScanned(false);

      // Test akses kamera terlebih dahulu
      let stream;
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        } else {
          // Fallback untuk browser lama
          const getUserMedia =
            navigator.getUserMedia ||
            navigator.webkitGetUserMedia ||
            navigator.mozGetUserMedia;
          if (getUserMedia) {
            stream = await new Promise((resolve, reject) => {
              getUserMedia.call(navigator, { video: true }, resolve, reject);
            });
          } else {
            throw new Error("getUserMedia tidak didukung");
          }
        }

        // Hentikan stream test
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
      } catch (error) {
        console.error("Camera access test failed:", error);
        if (error.name === "NotAllowedError") {
          showError(
            "Izin kamera ditolak. Silakan refresh halaman dan izinkan akses kamera."
          );
        } else if (error.name === "NotFoundError") {
          showError(
            "Kamera tidak ditemukan. Pastikan kamera terhubung dan tidak digunakan aplikasi lain."
          );
        } else {
          showError("Gagal mengakses kamera: " + error.message);
        }
        setIsScanning(false);
        return;
      }

      // Create new Html5Qrcode instance
      const html5QrCode = new Html5Qrcode("qr-reader-modal");
      html5QrCodeRef.current = html5QrCode;

      // Get available cameras
      const cameras = await Html5Qrcode.getCameras();
      if (cameras && cameras.length > 0) {
        const cameraId = cameras[0].id;

        // Start scanning
        await html5QrCode.start(
          cameraId,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            handleQRCodeScan(decodedText);
          },
          (error) => {
            // Kurangi log error untuk scanning
            if (!error.includes("NotFoundException")) {
              console.warn("QR Code scan error:", error);
            }
          }
        );

        setScanner(html5QrCode);
      } else {
        showError("Tidak ada kamera yang tersedia");
        setIsScanning(false);
      }
    } catch (error) {
      console.error("Error starting scanner:", error);
      showError("Gagal memulai pemindai: " + error.message);
      setIsScanning(false);
    }
  };

  // Internal function to stop scanner without closing modal
  const stopScannerInternal = async () => {
    try {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
      }

      // Clear references
      html5QrCodeRef.current = null;
      setScanner(null);

      // Additional cleanup: stop all video tracks
      const videoElements = document.querySelectorAll("video");
      videoElements.forEach((video) => {
        if (video.srcObject) {
          const stream = video.srcObject;
          const tracks = stream.getTracks();
          tracks.forEach((track) => {
            track.stop();
          });
          video.srcObject = null;
        }
      });
    } catch (error) {
      console.warn("Error stopping scanner:", error);
    }
  };

  // Fungsi untuk menutup scanner modal
  const closeScannerModal = async () => {
    await stopScannerInternal();
    setShowScannerModal(false);
    setIsScanning(false);
    setHasScanned(false);
  };

  // Fungsi untuk menangani hasil scan QR code
  const handleQRCodeScan = async (scannedData) => {
    // Prevent multiple scans
    if (hasScanned) {
      return;
    }

    try {
      // Mark as scanned to prevent multiple processing
      setHasScanned(true);

      // Close scanner modal immediately
      await closeScannerModal();

      // Coba parse sebagai JSON jika data berupa objek
      let ticketCode = scannedData;

      if (scannedData.startsWith("{") && scannedData.endsWith("}")) {
        const parsedData = JSON.parse(scannedData);
        ticketCode =
          parsedData.ticketCode || parsedData.ticket_code || scannedData;
      }

      setManualTicketCode(ticketCode);

      // Auto-validate setelah scan
      setTimeout(() => {
        handleValidation(ticketCode);
      }, 100);
    } catch (error) {
      console.error("Error parsing QR data:", error);
      // Jika gagal parse, gunakan data asli
      setManualTicketCode(scannedData);
      setTimeout(() => {
        handleValidation(scannedData);
      }, 100);
    }
  };

  const loadDashboardData = async () => {
    try {
      const response = await ticketService.getStaffStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      showError("Gagal memuat data dashboard");
    }
  };

  const loadTodayTickets = async () => {
    try {
      const response = await ticketService.getTodayTickets(filters);
      if (response.success) {
        setTodayTickets(response.data.tickets || []);
      }
    } catch (error) {
      console.error("Error loading today tickets:", error);
      showError("Gagal memuat tiket hari ini");
    }
  };

  // Fungsi validasi umum untuk manual dan QR scan
  const handleValidation = async (ticketCode) => {
    if (!ticketCode || !ticketCode.trim()) {
      showWarning("Kode tiket tidak valid");
      return;
    }

    try {
      setLoading(true);
      // Get ticket details first to check payment method
      const response = await ticketService.getTicketByCode(ticketCode.trim());

      if (response.success) {
        const ticket = response.data;

        // Check if payment method is cash_on_location and payment is still pending
        if (
          ticket.payment_method === "cash_on_location" &&
          ticket.payment_status === "pending"
        ) {
          setCashPaymentTicket(ticket);
          setShowCashPayment(true);
        } else {
          // Normal validation flow
          setPendingValidation({ ticket_code: ticketCode.trim() });
          setShowConfirm(true);
        }
      }
    } catch (error) {
      console.error("Error getting ticket details:", error);
      if (error.response?.data?.message) {
        showError(error.response.data.message);
      } else {
        showError("Gagal mendapatkan detail tiket");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualValidation = () => {
    if (!manualTicketCode.trim()) {
      showWarning("Masukkan kode tiket");
      return;
    }

    handleValidation(manualTicketCode);
  };

  // Handle cash payment confirmation
  const handleCashPayment = async (isPaid) => {
    if (!cashPaymentTicket) return;

    try {
      setLoading(true);

      if (isPaid) {
        // Process cash payment
        const paymentResponse = await ticketService.processCashPayment(
          cashPaymentTicket.ticket_code
        );

        if (paymentResponse.success) {
          showSuccess("Pembayaran cash berhasil diproses");

          // Now proceed with validation
          setPendingValidation({ ticket_code: cashPaymentTicket.ticket_code });
          setShowCashPayment(false);
          setCashPaymentTicket(null);
          setShowConfirm(true);
        }
      } else {
        // Cancel payment
        setShowCashPayment(false);
        setCashPaymentTicket(null);
        showWarning("Pembayaran dibatalkan");
      }
    } catch (error) {
      console.error("Error processing cash payment:", error);
      if (error.response?.data?.message) {
        showError(error.response.data.message);
      } else {
        showError("Gagal memproses pembayaran cash");
      }
    } finally {
      setLoading(false);
    }
  };

  const confirmValidation = async () => {
    if (!pendingValidation) return;

    try {
      setLoading(true);
      const response = await ticketService.validateTicket(
        pendingValidation.ticket_code
      );

      if (response.success) {
        setValidatedTicket(response.data);
        setShowTicketDetails(true);
        showSuccess("Tiket berhasil divalidasi");

        // Refresh data
        await loadDashboardData();
        await loadTodayTickets();

        // Reset form
        setManualTicketCode("");

        // Close QR scanner modal if it's open
        setShowScannerModal(false);
      }
    } catch (error) {
      console.error("Validation error:", error);
      if (error.response?.data?.message) {
        showError(error.response.data.message);
      } else {
        showError("Gagal memvalidasi tiket");
      }
    } finally {
      setLoading(false);
      setShowConfirm(false);
      setPendingValidation(null);
    }
  };

  const handleTicketClick = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketDetails(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-blue-100 text-blue-800", label: "Aktif" },
      used: { color: "bg-green-100 text-green-800", label: "Terpakai" },
      expired: { color: "bg-gray-100 text-gray-800", label: "Kedaluwarsa" },
      cancelled: { color: "bg-red-100 text-red-800", label: "Dibatalkan" },
      // Fallback untuk status lama yang mungkin masih ada
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      validated: { color: "bg-green-100 text-green-800", label: "Tervalidasi" },
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatTime = (timeString) => {
    return timeString ? timeString.substring(0, 5) : "-";
  };

  return (
    <div className="min-h-screen bg-gray-200 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Validasi Tiket Petugas
          </h1>
          <p className="text-gray-600">
            Scan QR code atau masukkan kode tiket untuk validasi
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiBarChart className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Tiket Hari Ini
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.todayTickets}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiCheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Sudah Divalidasi
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.todayValidated}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FiClock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Menunggu Validasi
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.pendingValidation}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FiUser className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Validasi Saya
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalValidatedByStaff}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Ticket Validation */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Validasi Tiket
            </h2>

            <div className="space-y-6">
              <div className="text-center">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 mb-4">
                  <div className="flex justify-center space-x-4 mb-4">
                    <FiCamera className="h-12 w-12 text-blue-500" />
                    <FiSearch className="h-12 w-12 text-gray-400" />
                  </div>
                  <p className="text-gray-500 mb-4">
                    Pindai QR Code atau masukkan kode tiket manual
                  </p>

                  {/* QR Scanner Button */}
                  <button
                    onClick={openScannerModal}
                    disabled={testingCamera}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {testingCamera ? (
                      <>
                        <FiRefreshCw className="animate-spin h-4 w-4 mr-2" />
                        Mengecek Kamera...
                      </>
                    ) : (
                      <>
                        <FiCamera className="h-4 w-4 mr-2" />
                        Pindai QR Code
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Manual Input */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Atau Input Kode Tiket Manual
                </h3>
                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                  <input
                    type="text"
                    value={manualTicketCode}
                    onChange={(e) => setManualTicketCode(e.target.value)}
                    placeholder="Masukkan kode tiket"
                    className="flex border border-gray-300 text-sm rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleManualValidation();
                      }
                    }}
                  />
                  <button
                    onClick={handleManualValidation}
                    disabled={loading}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <FiSearch className="mr-2" />
                        Validasi
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Tickets */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex-col sm:flex-row space-y-4 justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Tiket Hari Ini
              </h2>
              <div className="flex items-center justify-between space-x-3">
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      status: e.target.value,
                      page: 1,
                    }))
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Pending</option>
                  <option value="validated">Validated</option>
                </select>
                <button
                  onClick={loadTodayTickets}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FiRefreshCw className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {todayTickets.length === 0 ? (
                <div className="text-center py-8">
                  <FiList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Tidak ada tiket hari ini</p>
                </div>
              ) : (
                todayTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => handleTicketClick(ticket)}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-gray-900">
                          {ticket.ticket_code}
                        </p>
                        <p className="text-sm text-gray-600">
                          {ticket.passenger_name}
                        </p>
                      </div>
                      {getStatusBadge(ticket.ticket_status)}
                    </div>

                    {ticket.schedule && (
                      <div className="text-sm text-gray-600">
                        <div className="flex items-center mb-1">
                          <FiMapPin className="h-4 w-4 mr-1" />
                          {ticket.schedule.route_from} →{" "}
                          {ticket.schedule.route_to}
                        </div>
                        <div className="flex items-center">
                          <FiClock className="h-4 w-4 mr-1" />
                          {formatTime(ticket.schedule.departure_time)}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Confirmation Dialog */}
        <ConfirmDialog
          isOpen={showConfirm}
          onClose={() => {
            setShowConfirm(false);
            setPendingValidation(null);
          }}
          onConfirm={confirmValidation}
          title="Konfirmasi Validasi Tiket"
          message={`Apakah Anda yakin ingin memvalidasi tiket dengan kode: ${pendingValidation?.ticket_code}?`}
          confirmText="Validasi"
          cancelText="Batal"
          loading={loading}
        />

        {/* Cash Payment Dialog */}
        {showCashPayment && cashPaymentTicket && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Konfirmasi Pembayaran Cash
                </h3>
                <button
                  onClick={() => handleCashPayment(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <FiAlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                    <span className="text-yellow-800 font-medium">
                      Pembayaran di Tempat
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Kode Tiket:</span>
                    <span className="font-medium">
                      {cashPaymentTicket.ticket_code}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Penumpang:</span>
                    <span className="font-medium">
                      {cashPaymentTicket.passenger_name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Bayar:</span>
                    <span className="font-medium text-green-600">
                      Rp{" "}
                      {cashPaymentTicket.total_price?.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 mt-4">
                  Apakah penumpang sudah memberikan pembayaran secara tunai?
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => handleCashPayment(false)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleCashPayment(true)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <FiRefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    "Sudah Bayar"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Ticket Details Modal */}
        {showTicketDetails && (validatedTicket || selectedTicket) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Detail Tiket
                </h3>
                <button
                  onClick={() => {
                    setShowTicketDetails(false);
                    setValidatedTicket(null);
                    setSelectedTicket(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              {(() => {
                const ticket = validatedTicket || selectedTicket;
                return (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Kode Tiket
                      </p>
                      <p className="text-lg font-semibold text-gray-900">
                        {ticket.ticket_code}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Penumpang
                      </p>
                      <p className="text-gray-900">{ticket.passenger_name}</p>
                      <p className="text-sm text-gray-600">
                        {ticket.passenger_phone}
                      </p>
                    </div>

                    {ticket.schedule && (
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Jadwal
                        </p>
                        <div className="flex items-center text-gray-900 mb-1">
                          <FiMapPin className="h-4 w-4 mr-1" />
                          {ticket.schedule.route_from} →{" "}
                          {ticket.schedule.route_to}
                        </div>
                        <div className="flex items-center text-gray-900">
                          <FiClock className="h-4 w-4 mr-1" />
                          {ticket.schedule.departure_date}{" "}
                          {formatTime(ticket.schedule.departure_time)}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Jumlah Penumpang
                      </p>
                      <p className="text-gray-900">
                        {ticket.passenger_count} orang
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Total Harga
                      </p>
                      <p className="text-lg font-semibold text-gray-900">
                        {formatCurrency(ticket.total_price)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Status
                      </p>
                      {getStatusBadge(ticket.ticket_status)}
                    </div>

                    {ticket.validator && (
                      <div>
                        <p className="text-sm font-medium text-gray-600">
                          Divalidasi oleh
                        </p>
                        <p className="text-gray-900">{ticket.validator.name}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(ticket.validated_at).toLocaleString(
                            "id-ID"
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {showScannerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Pindai QR Code Tiket
              </h3>
              <button
                onClick={closeScannerModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX className="h-6 w-6" />
              </button>
            </div>

            <div className="text-center mb-4">
              <p className="text-sm text-gray-600">
                Arahkan kamera ke QR code pada tiket
              </p>
            </div>

            {/* QR Reader Container */}
            <div
              id="qr-reader-modal"
              className="w-full"
              style={{ minHeight: "300px" }}
            ></div>

            <div className="mt-4 text-center">
              <button
                onClick={closeScannerModal}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffTicketValidation;
