import React, { useState, useEffect } from "react";
import {
  FiCopy,
  FiCheck,
  FiClock,
  FiUpload,
  FiCreditCard,
} from "react-icons/fi";

const BankTransferDetail = ({
  paymentConfig,
  totalAmount,
  formData, // Ganti ticketData dengan formData
  onPaymentProofUpload,
  onPaymentComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
  const [copiedField, setCopiedField] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);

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

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(""), 2000);
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);

      console.log("=== BANK TRANSFER UPLOAD START ===");
      console.log("File info:", {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: new Date(file.lastModified).toISOString(),
      });

      try {
        // Simpan file secara temporary atau encode sebagai base64
        const reader = new FileReader();
        reader.onload = (event) => {
          const fileData = {
            name: file.name,
            size: file.size,
            type: file.type,
            data: event.target.result, // base64 data
          };

          setPaymentProof(event.target.result);
          onPaymentProofUpload(fileData);

          console.log("File prepared for ticket creation");
          console.log("=== BANK TRANSFER UPLOAD SUCCESS ===");
        };

        reader.onerror = (error) => {
          console.error("File reading error:", error);
          throw new Error("Gagal membaca file");
        };

        reader.readAsDataURL(file);
      } catch (error) {
        console.error("=== BANK TRANSFER UPLOAD ERROR ===");
        console.error("Upload error details:", {
          message: error.message,
          stack: error.stack,
          fileName: file?.name,
          fileSize: file?.size,
          fileType: file?.type,
          timestamp: new Date().toISOString(),
        });

        alert(`Gagal memproses file: ${error.message}`);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleComplete = async () => {
    if (paymentProof && !confirming) {
      setConfirming(true);
      try {
        await onPaymentComplete({
          payment_method: "bank_transfer",
          payment_config_id: paymentConfig.id,
          payment_proof: paymentProof,
        });
      } catch (error) {
        console.error('Payment completion error:', error);
        // Don't reset confirming state here to prevent multiple attempts
        // Let the parent component handle the error
      }
      // Note: confirming state will be reset when component unmounts or parent handles success
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div></div>
        <h3 className="text-lg font-medium text-gray-900">Transfer Bank</h3>
        <div className="flex items-center gap-2 text-red-600">
          <FiClock className="w-4 h-4" />
          <span className="text-sm font-medium">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-green-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Bank:</span>
          <span className="font-medium">{paymentConfig.provider_name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total Transfer:</span>
          <span className="text-xl font-bold text-green-600">
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {/* Bank Account Details */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <FiCreditCard className="w-5 h-5 text-green-600" />
          <h4 className="font-medium text-gray-900">Detail Rekening</h4>
        </div>

        <div className="space-y-4">
          {/* Account Number */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Nomor Rekening
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded font-mono text-lg">
                {paymentConfig.account_number}
              </div>
              <button
                onClick={() =>
                  copyToClipboard(
                    paymentConfig.account_number,
                    "account_number"
                  )
                }
                className="p-2 text-gray-500 hover:text-gray-700"
              >
                {copiedField === "account_number" ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <FiCopy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Nama Pemilik Rekening
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded">
                {paymentConfig.account_name}
              </div>
              <button
                onClick={() =>
                  copyToClipboard(paymentConfig.account_name, "account_name")
                }
                className="p-2 text-gray-500 hover:text-gray-700"
              >
                {copiedField === "account_name" ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <FiCopy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Jumlah Transfer
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 p-3 bg-yellow-50 border border-yellow-200 rounded font-bold text-lg text-yellow-800">
                {formatCurrency(totalAmount)}
              </div>
              <button
                onClick={() =>
                  copyToClipboard(totalAmount.toString(), "amount")
                }
                className="p-2 text-gray-500 hover:text-gray-700"
              >
                {copiedField === "amount" ? (
                  <FiCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <FiCopy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Instruksi Transfer:</h4>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
          <li>Buka aplikasi mobile banking atau kunjungi ATM terdekat</li>
          <li>Pilih menu "Transfer" atau "Kirim Uang"</li>
          <li>
            Masukkan nomor rekening tujuan:{" "}
            <span className="font-mono font-medium text-gray-900">
              {paymentConfig.account_number}
            </span>
          </li>
          <li>
            Masukkan jumlah transfer:{" "}
            <span className="font-medium text-gray-900">
              {formatCurrency(totalAmount)}
            </span>
          </li>
          <li>
            Pastikan nama penerima sesuai:{" "}
            <span className="font-medium text-gray-900">
              {paymentConfig.account_name}
            </span>
          </li>
          <li>Konfirmasi dan lakukan transfer</li>
          <li>Simpan bukti transfer dan upload di bawah ini</li>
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
            Upload Bukti Transfer
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            Upload screenshot atau foto bukti transfer dari mobile banking/ATM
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
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer"
          >
            <FiUpload className="w-4 h-4" />
            {uploading ? "Mengupload..." : "Pilih File"}
          </label>

          {paymentProof && (
            <div className="mt-4">
              <div className="inline-block border border-gray-200 rounded-lg overflow-hidden">
                <img
                  src={paymentProof}
                  alt="Bukti Transfer"
                  className="w-32 h-32 object-cover"
                />
              </div>
              <p className="text-sm text-green-600 mt-2">
                ✓ Bukti transfer berhasil diupload
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div>
        <button
          onClick={handleComplete}
          disabled={!paymentProof}
          className={`w-full px-4 py-2 text-white rounded-md transition-colors ${
            !paymentProof
              ? "bg-gray-400 cursor-not-allowed"
              : confirming
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {confirming ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Memproses...</span>
            </div>
          ) : (
            "Konfirmasi Transfer"
          )}
        </button>
      </div>

      {/* Warning */}
      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
        <p className="text-sm text-red-800">
          <strong>Penting:</strong> Transfer akan diverifikasi oleh admin dalam
          1x24 jam. Pastikan transfer dilakukan sesuai dengan nominal dan
          rekening yang tertera di atas.
        </p>
      </div>
    </div>
  );
};

export default BankTransferDetail;
