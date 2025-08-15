import React, { useState, useEffect } from "react";
import {
  FiCopy,
  FiCheck,
  FiClock,
  FiUpload,
  FiImage,
} from "react-icons/fi";

const QRPaymentDetail = ({ paymentConfig, totalAmount, ticketData, onPaymentProofUpload, onPaymentComplete }) => {
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
  const [copied, setCopied] = useState(false);
  const [paymentProof, setPaymentProof] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);
      
      try {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('payment_proof', file);
        
        // Upload to backend
        const response = await fetch(`http://localhost:5001/api/tickets/${ticketData.id}/upload-payment-proof`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: formData,
        });
        
        if (response.ok) {
          const result = await response.json();
          const fileUrl = `http://localhost:5001${result.data.payment_proof}`;
          setPaymentProof(fileUrl);
          onPaymentProofUpload(result.data.payment_proof);
        } else {
          // Get detailed error information
          let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch (parseError) {
            console.warn('Could not parse error response:', parseError);
          }
          throw new Error(`Upload failed - ${errorMessage}`);
        }
      } catch (error) {
        console.error('Upload error details:', {
          message: error.message,
          stack: error.stack,
          ticketId: ticketData?.id,
          fileName: file?.name,
          fileSize: file?.size,
          fileType: file?.type
        });
        
        // Show user-friendly error message
        let userMessage = 'Gagal mengupload bukti pembayaran';
        if (error.message.includes('HTTP 413')) {
          userMessage = 'File terlalu besar. Maksimal 5MB.';
        } else if (error.message.includes('HTTP 400')) {
          userMessage = 'Format file tidak didukung. Gunakan file gambar (JPG, PNG).';
        } else if (error.message.includes('HTTP 401')) {
          userMessage = 'Sesi login telah berakhir. Silakan login kembali.';
        } else if (error.message.includes('HTTP 404')) {
          userMessage = 'Tiket tidak ditemukan. Silakan refresh halaman.';
        } else if (error.message.includes('Network')) {
          userMessage = 'Koneksi bermasalah. Periksa internet Anda.';
        }
        
        alert(`${userMessage}\n\nDetail error: ${error.message}`);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleComplete = () => {
    if (paymentProof) {
      onPaymentComplete({
        payment_method: "qr_code",
        payment_config_id: paymentConfig.id,
        payment_proof: paymentProof,
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900">
          Pembayaran QR Code
        </h3>
        <div className="flex items-center gap-2 text-red-600">
          <FiClock className="w-4 h-4" />
          <span className="text-sm font-medium">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-blue-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Provider:</span>
          <span className="font-medium">{paymentConfig.provider_name}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Merchant:</span>
          <span className="font-medium">{paymentConfig.account_name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total Pembayaran:</span>
          <span className="text-xl font-bold text-blue-600">
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {/* QR Code */}
      <div className="text-center mb-6">
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
          {paymentConfig.qr_code_image ? (
            <img
              src={paymentConfig.qr_code_image}
              alt="QR Code"
              className="w-64 h-64 object-contain"
            />
          ) : (
            <div className="w-64 h-64 bg-gray-100 flex items-center justify-center">
              <FiImage className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Scan QR Code di atas dengan aplikasi e-wallet Anda
        </p>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Instruksi Pembayaran:</h4>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
          <li>Buka aplikasi e-wallet Anda (GoPay, OVO, DANA, dll)</li>
          <li>Pilih menu "Scan QR" atau "Bayar"</li>
          <li>Scan QR Code di atas</li>
          <li>
            Pastikan jumlah pembayaran sesuai:{" "}
            <span className="font-medium text-gray-900">
              {formatCurrency(totalAmount)}
            </span>
          </li>
          <li>Konfirmasi pembayaran di aplikasi Anda</li>
          <li>Upload bukti pembayaran di bawah ini</li>
        </ol>
        
        {paymentConfig.instructions && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              <strong>Catatan:</strong> {paymentConfig.instructions}
            </p>
          </div>
        )}
      </div>

      {/* Upload Payment Proof */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6">
        <div className="text-center">
          <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <h4 className="text-sm font-medium text-gray-900 mb-1">
            Upload Bukti Pembayaran
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            Upload screenshot atau foto bukti transfer Anda
          </p>
          
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="payment-proof"
          />
          
          <label
            htmlFor="payment-proof"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
          >
            <FiUpload className="w-4 h-4" />
            {uploading ? "Mengupload..." : "Pilih File"}
          </label>
          
          {paymentProof && (
            <div className="mt-4">
              <div className="inline-block border border-gray-200 rounded-lg overflow-hidden">
                <img
                  src={paymentProof}
                  alt="Bukti Pembayaran"
                  className="w-32 h-32 object-cover"
                />
              </div>
              <p className="text-sm text-green-600 mt-2">
                ✓ Bukti pembayaran berhasil diupload
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleComplete}
          disabled={!paymentProof}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Konfirmasi Pembayaran
        </button>
      </div>

      {/* Warning */}
      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
        <p className="text-sm text-red-800">
          <strong>Penting:</strong> Pembayaran akan diverifikasi oleh admin dalam 1x24 jam. 
          Pastikan bukti pembayaran yang diupload jelas dan sesuai dengan jumlah yang tertera.
        </p>
      </div>
    </div>
  );
};

export default QRPaymentDetail;