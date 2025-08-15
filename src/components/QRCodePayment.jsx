import React, { useState, useEffect } from "react";
import { FiCopy, FiCheck, FiRefreshCw, FiClock } from "react-icons/fi";
import { useToast } from "../contexts/ToastContext";

const QRCodePayment = ({ ticketData, onPaymentComplete, onClose }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("pending"); // pending, paid, expired
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const { showSuccess, showError } = useToast();

  // Generate QR Code when component mounts
  useEffect(() => {
    generateQRCode();
  }, []);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0 && paymentStatus === "pending") {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setPaymentStatus("expired");
    }
  }, [timeLeft, paymentStatus]);

  // Check payment status periodically
  useEffect(() => {
    if (paymentStatus === "pending" && paymentId) {
      const interval = setInterval(() => {
        checkPaymentStatus();
      }, 5000); // Check every 5 seconds

      return () => clearInterval(interval);
    }
  }, [paymentStatus, paymentId]);

  const generateQRCode = async () => {
    try {
      setLoading(true);

      // Generate unique payment ID
      const newPaymentId = `PAY_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      setPaymentId(newPaymentId);

      // Calculate total amount
      const totalAmount =
        ticketData.schedule.price * ticketData.passenger_count;

      // Create payment data for QR Code
      const paymentData = {
        merchant_name: "E-Tiket Bus",
        merchant_id: "ETIKET001",
        amount: totalAmount,
        currency: "IDR",
        payment_id: newPaymentId,
        description: `Tiket Bus ${ticketData.schedule.route_from} - ${ticketData.schedule.route_to}`,
        callback_url: `${window.location.origin}/payment/callback`,
        expired_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
      };

      // For demo purposes, we'll use a QR code generator service
      // In production, you would integrate with actual payment gateway like QRIS, GoPay, OVO, etc.
      const qrString = JSON.stringify(paymentData);
      const qrCodeApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
        qrString
      )}`;

      setQrCodeUrl(qrCodeApiUrl);

      // Store payment data in localStorage for demo
      localStorage.setItem(
        `payment_${newPaymentId}`,
        JSON.stringify({
          ...paymentData,
          status: "pending",
          created_at: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Error generating QR code:", error);
      showError("Gagal membuat QR Code pembayaran");
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    try {
      // In production, this would call your payment gateway API
      // For demo, we'll check localStorage
      const paymentData = localStorage.getItem(`payment_${paymentId}`);
      if (paymentData) {
        const payment = JSON.parse(paymentData);
        if (payment.status === "paid") {
          setPaymentStatus("paid");
          showSuccess("Pembayaran berhasil!");
          onPaymentComplete({
            payment_id: paymentId,
            payment_method: "qr_code",
            payment_proof: `QR_${paymentId}`,
            amount: payment.amount,
          });
        }
      }
    } catch (error) {
      console.error("Error checking payment status:", error);
    }
  };

  const copyPaymentId = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    showSuccess("Payment ID disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const simulatePayment = () => {
    // For demo purposes - simulate successful payment
    const paymentData = localStorage.getItem(`payment_${paymentId}`);
    if (paymentData) {
      const payment = JSON.parse(paymentData);
      payment.status = "paid";
      payment.paid_at = new Date().toISOString();
      localStorage.setItem(`payment_${paymentId}`, JSON.stringify(payment));
      checkPaymentStatus();
    }
  };

  if (paymentStatus === "expired") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-red-600 text-6xl mb-4">⏰</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Pembayaran Kedaluwarsa
            </h3>
            <p className="text-gray-600 mb-4">
              Waktu pembayaran telah habis. Silakan coba lagi.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={generateQRCode}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Buat QR Baru
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStatus === "paid") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-green-600 text-6xl mb-4">✅</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Pembayaran Berhasil!
            </h3>
            <p className="text-gray-600 mb-4">Tiket Anda sedang diproses.</p>
            <button
              onClick={onClose}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              Lanjutkan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Pembayaran QR Code
          </h3>

          {/* Timer */}
          <div className="flex items-center justify-center mb-4 text-orange-600">
            <FiClock className="mr-2" />
            <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
          </div>

          {/* QR Code */}
          <div className="mb-6">
            {loading ? (
              <div className="w-64 h-64 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                <FiRefreshCw className="animate-spin text-gray-400 text-2xl" />
              </div>
            ) : (
              <img
                src={qrCodeUrl}
                alt="QR Code Pembayaran"
                className="w-64 h-64 mx-auto border rounded-lg"
              />
            )}
          </div>

          {/* Payment Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4 text-left">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Rute:</span>
                <span className="font-medium">
                  {ticketData.schedule.route_from} -{" "}
                  {ticketData.schedule.route_to}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Penumpang:</span>
                <span className="font-medium">
                  {ticketData.passenger_count} orang
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sistem Harga:</span>
                <span className="font-medium">
                  {ticketData.passenger_count <= 5 ? 'Carter (≤5 orang)' : 'Per Orang (>5 orang)'}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-gray-900 font-semibold">Total:</span>
                <span className="font-bold text-lg">
                  Rp{" "}
                  {(
                    ticketData.passenger_count <= 5 ? 100000 : 20000 * ticketData.passenger_count
                  ).toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>

          {/* Payment ID */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Payment ID:
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={paymentId}
                readOnly
                className="flex-1 px-3 py-2 border rounded-md bg-gray-50 text-sm font-mono"
              />
              <button
                onClick={copyPaymentId}
                className="p-2 text-gray-600 hover:text-blue-600"
              >
                {copied ? <FiCheck className="text-green-600" /> : <FiCopy />}
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="text-left mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">
              Cara Pembayaran:
            </h4>
            <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
              <li>Buka aplikasi e-wallet (GoPay, OVO, DANA, dll)</li>
              <li>Pilih menu "Scan QR" atau "Bayar"</li>
              <li>Scan QR Code di atas</li>
              <li>Konfirmasi pembayaran di aplikasi</li>
              <li>Tunggu konfirmasi pembayaran</li>
            </ol>
          </div>

          {/* Demo Button - Remove in production */}
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-700 mb-2">
              Demo Mode - Simulasi Pembayaran:
            </p>
            <button
              onClick={simulatePayment}
              className="w-full bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700"
            >
              Simulasi Pembayaran Berhasil
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={generateQRCode}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              <FiRefreshCw
                className={`inline mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh QR
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodePayment;
