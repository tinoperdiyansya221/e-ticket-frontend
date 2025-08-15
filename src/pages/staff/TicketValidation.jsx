import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import ticketService from '../../services/ticketService';
import { useToast } from '../../contexts/ToastContext';
import {
  FiCamera,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiSearch,
  FiMapPin,
  FiClock,
  FiUser,
  FiCreditCard,
  FiAlertTriangle,
  FiEye,
  FiX
} from 'react-icons/fi';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';

const TicketValidation = () => {
  const { showSuccess, showError, showWarning } = useToast();
  const [scanner, setScanner] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualTicketId, setManualTicketId] = useState('');
  const [validatedTicket, setValidatedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingValidation, setPendingValidation] = useState(null);
  const [recentValidations, setRecentValidations] = useState([]);
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    loadRecentValidations();
    return () => {
      // Cleanup scanner when component unmounts
      stopScanner();
    };
  }, []);

  const loadRecentValidations = async () => {
    try {
      const response = await ticketService.getTodayTickets({
        status: 'validated',
        limit: 10
      });

      if (response.success) {
        setRecentValidations(response.data.tickets || []);
      }
    } catch (error) {
      console.error('Error loading recent validations:', error);
    }
  };

  const startScanner = async () => {
    try {
      // Stop any existing scanner first
      await stopScanner();
      
      // Reset scan protection
      setHasScanned(false);
      
      // Create new Html5Qrcode instance
      const html5QrCode = new Html5Qrcode("qr-reader");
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
            aspectRatio: 1.0
          },
          (decodedText) => {
            handleQRCodeScan(decodedText);
          },
          (error) => {
            // Handle scan error silently (avoid console spam)
            if (!error.includes('NotFoundException')) {
              console.log('QR scan error:', error);
            }
          }
        );
        
        setScanner(html5QrCode);
        setIsScanning(true);
      } else {
        showError('Tidak ada kamera yang tersedia');
      }
    } catch (error) {
      console.error('Error starting scanner:', error);
      showError('Gagal memulai scanner: ' + error.message);
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    try {
      // Stop Html5Qrcode instance
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
      }
      
      // Clear references
      html5QrCodeRef.current = null;
      setScanner(null);
      
      // Additional cleanup: stop all video tracks
      const videoElements = document.querySelectorAll('video');
      videoElements.forEach(video => {
        if (video.srcObject) {
          const stream = video.srcObject;
          const tracks = stream.getTracks();
          tracks.forEach(track => {
            track.stop();
          });
          video.srcObject = null;
        }
      });
      
    } catch (error) {
      console.error('Error stopping scanner:', error);
    } finally {
      setIsScanning(false);
      setHasScanned(false);
    }
  };

  const handleQRCodeScan = async (qrData) => {
    // Prevent multiple scans
    if (hasScanned) {
      return;
    }
    
    try {
      // Mark as scanned to prevent multiple processing
      setHasScanned(true);
      
      // Stop scanner immediately after successful scan
      await stopScanner();
      
      // Parse QR code data
      let ticketData;
      try {
        ticketData = JSON.parse(qrData);
      } catch {
        // If not JSON, assume it's just the ticket ID
        ticketData = { ticketId: qrData };
      }

      const ticketId = ticketData.ticketId || ticketData.id || qrData;
      await validateTicket(ticketId);
    } catch (error) {
      console.error('QR scan error:', error);
      showError('QR code tidak valid');
      // Stop scanner on error as well
      await stopScanner();
    }
  };

  const handleManualValidation = async (e) => {
    e.preventDefault();
    if (!manualTicketId.trim()) {
      showWarning('Masukkan ID tiket');
      return;
    }
    await validateTicket(manualTicketId.trim());
  };

  const validateTicket = async (ticketId) => {
    try {
      setLoading(true);
      
      // Get ticket details first
      const ticketResponse = await ticketService.getTicketById(ticketId);
      
      if (!ticketResponse.success) {
        showError('Tiket tidak ditemukan');
        // Close any open confirmation modal
        setShowConfirm(false);
        setPendingValidation(null);
        return;
      }

      const ticket = ticketResponse.data.ticket;
      
      // Check if ticket is already validated
      if (ticket.status === 'confirmed') {
        setValidatedTicket(ticket);
        setShowTicketDetails(true);
        showWarning('Tiket sudah tervalidasi sebelumnya');
        // Close any open confirmation modal
        setShowConfirm(false);
        setPendingValidation(null);
        return;
      }

      // Check if ticket is valid for validation
      if (ticket.status !== 'paid') {
        showError(`Tiket tidak dapat divalidasi. Status: ${ticket.status}`);
        // Close any open confirmation modal
        setShowConfirm(false);
        setPendingValidation(null);
        return;
      }

      // Check if ticket is for today or future
      const scheduleDate = new Date(ticket.Schedule.departure_time);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      scheduleDate.setHours(0, 0, 0, 0);

      if (scheduleDate < today) {
        showError('Tiket sudah kedaluwarsa');
        // Close any open confirmation modal
        setShowConfirm(false);
        setPendingValidation(null);
        return;
      }

      // Show confirmation dialog
      setPendingValidation(ticket);
      setShowConfirm(true);

    } catch (error) {
      console.error('Error validating ticket:', error);
      showError('Gagal memvalidasi tiket');
      // Close any open confirmation modal
      setShowConfirm(false);
      setPendingValidation(null);
    } finally {
      setLoading(false);
    }
  };

  const confirmValidation = async () => {
    try {
      setLoading(true);
      
      const response = await ticketService.validateTicket(pendingValidation.id);
      
      if (response.success) {
        setValidatedTicket(response.data.ticket);
        setShowTicketDetails(true);
        setManualTicketId('');
        showSuccess('Tiket berhasil divalidasi');
        loadRecentValidations();
      } else {
        showError(response.message || 'Gagal memvalidasi tiket');
      }
    } catch (error) {
      console.error('Error confirming validation:', error);
      showError('Gagal memvalidasi tiket');
    } finally {
      setLoading(false);
      // Don't close modal here, let ConfirmDialog handle it
      // setShowConfirm(false);
      // setPendingValidation(null);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Validasi Tiket</h1>
          <p className="text-gray-600">Scan QR code atau masukkan ID tiket untuk validasi</p>
        </div>
        <button
          onClick={loadRecentValidations}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw className="w-4 h-4" />
          Perbarui
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Scanner Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pindai Kode QR</h2>
          
          {!isScanning ? (
            <div className="text-center py-8">
              <FiCamera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Klik tombol di bawah untuk memulai pindai kode QR</p>
              <button
                onClick={startScanner}
                className="flex items-center gap-2 mx-auto px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FiCamera className="w-5 h-5" />
                Mulai Pindai
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div id="qr-reader" ref={scannerRef} className="w-full"></div>
              <button
                onClick={stopScanner}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <FiX className="w-4 h-4" />
                Berhenti Pindai
              </button>
            </div>
          )}
        </div>

        {/* Manual Input Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Input Manual</h2>
          
          <form onSubmit={handleManualValidation} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID Tiket
              </label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={manualTicketId}
                  onChange={(e) => setManualTicketId(e.target.value)}
                  placeholder="Masukkan ID tiket"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading || !manualTicketId.trim()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <FiCheckCircle className="w-5 h-5" />
              )}
              Validasi Tiket
            </button>
          </form>
        </div>
      </div>

      {/* Recent Validations */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Validasi Terbaru</h2>
        </div>
        <div className="p-6">
          {recentValidations.length === 0 ? (
            <div className="text-center py-8">
              <FiCheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada validasi hari ini</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentValidations.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">Tiket #{ticket.id}</span>
                      {getStatusBadge(ticket.ticket_status || 'validated')}
                    </div>
                    <div className="text-sm text-gray-600 mb-1">
                      <FiUser className="inline w-4 h-4 mr-1" />
                      {ticket.passenger_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      <FiMapPin className="inline w-4 h-4 mr-1" />
                      {ticket.Schedule?.departure_location} → {ticket.Schedule?.arrival_location}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(ticket.total_amount)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDateTime(ticket.updatedAt)}
                    </div>
                    <button
                      onClick={() => {
                        setValidatedTicket(ticket);
                        setShowTicketDetails(true);
                      }}
                      className="mt-1 text-xs text-blue-600 hover:text-blue-700"
                    >
                      <FiEye className="inline w-3 h-3 mr-1" />
                      Detail
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setPendingValidation(null);
        }}
        onConfirm={async () => {
          await confirmValidation();
          setShowConfirm(false);
          setPendingValidation(null);
        }}
        title="Konfirmasi Validasi"
        message={pendingValidation ? (
          <div className="space-y-2">
            <p>Apakah Anda yakin ingin memvalidasi tiket ini?</p>
            <div className="bg-gray-50 p-3 rounded-lg text-sm">
              <div><strong>ID:</strong> #{pendingValidation.id}</div>
              <div><strong>Penumpang:</strong> {pendingValidation.passenger_name}</div>
              <div><strong>Rute:</strong> {pendingValidation.Schedule?.departure_location} → {pendingValidation.Schedule?.arrival_location}</div>
              <div><strong>Waktu:</strong> {formatDateTime(pendingValidation.Schedule?.departure_time)}</div>
            </div>
          </div>
        ) : ''}
        confirmText="Validasi"
        cancelText="Batal"
        type="info"
        loading={loading}
      />

      {/* Ticket Details Modal */}
      {showTicketDetails && validatedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Detail Tiket</h3>
                <button
                  onClick={() => {
                    setShowTicketDetails(false);
                    setValidatedTicket(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Status */}
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
                  <FiCheckCircle className="w-5 h-5" />
                  <span className="font-medium">Tiket Tervalidasi</span>
                </div>
              </div>

              {/* Ticket Info */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">ID Tiket:</span>
                  <span className="font-medium">#{validatedTicket.id}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Penumpang:</span>
                  <span className="font-medium">{validatedTicket.passenger_name}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">No. Telepon:</span>
                  <span className="font-medium">{validatedTicket.passenger_phone}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <FiMapPin className="w-4 h-4 text-gray-500" />
                    <span className="font-medium text-gray-900">Rute Perjalanan</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {validatedTicket.Schedule?.departure_location} → {validatedTicket.Schedule?.arrival_location}
                  </div>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <FiClock className="w-4 h-4 text-gray-500" />
                    <span className="font-medium text-gray-900">Waktu Keberangkatan</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {formatDateTime(validatedTicket.Schedule?.departure_time)}
                  </div>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Jumlah Kursi:</span>
                    <span className="font-medium">{validatedTicket.seat_count}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Bayar:</span>
                    <span className="font-medium text-lg">{formatCurrency(validatedTicket.total_amount)}</span>
                  </div>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Divalidasi:</span>
                    <span className="text-gray-900">{formatDateTime(validatedTicket.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketValidation;