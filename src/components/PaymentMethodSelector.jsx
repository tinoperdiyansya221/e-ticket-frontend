import React, { useState } from "react";
import {
  FiCreditCard,
  FiSmartphone,
  FiMapPin,
  FiUpload,
  FiCheck,
} from "react-icons/fi";
import QRCodePayment from "./QRCodePayment";

const PaymentMethodSelector = ({
  selectedMethod,
  onMethodChange,
  paymentProof,
  onProofChange,
  ticketData,
  bookingData,
  onPaymentComplete,
}) => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showQRPayment, setShowQRPayment] = useState(false);

  const paymentMethods = [
    {
      id: "qr_code",
      name: "Scan QR Code",
      description: "Bayar menggunakan QRIS atau e-wallet",
      icon: FiSmartphone,
      color: "bg-blue-50 border-blue-200 text-blue-700",
      iconColor: "text-blue-600",
    },
    {
      id: "bank_transfer",
      name: "Transfer Bank",
      description: "Transfer ke rekening perusahaan",
      icon: FiCreditCard,
      color: "bg-green-50 border-green-200 text-green-700",
      iconColor: "text-green-600",
    },
    {
      id: "cash_on_location",
      name: "Bayar Di Tempat",
      description: "Bayar saat keberangkatan",
      icon: FiMapPin,
      color: "bg-orange-50 border-orange-200 text-orange-700",
      iconColor: "text-orange-600",
    },
  ];

  const handleMethodSelect = (methodId) => {
    onMethodChange(methodId);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadProgress(0);

      try {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append("payment_proof", file);

        // Upload to backend
        const response = await fetch(
          `https://e-ticket.duckdns.org/api/tickets/${bookingData.ticketId}/upload-payment-proof`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: formData,
          }
        );

        if (response.ok) {
          const result = await response.json();
          setUploadProgress(100);
          if (onProofChange) {
            onProofChange(result.data.payment_proof);
          }
        } else {
          // Get detailed error information
          let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch (parseError) {
            console.warn("Could not parse error response:", parseError);
          }
          throw new Error(`Upload failed - ${errorMessage}`);
        }
      } catch (error) {
        console.error("Upload error details:", {
          message: error.message,
          stack: error.stack,
          ticketId: bookingData?.ticketId,
          fileName: file?.name,
          fileSize: file?.size,
          fileType: file?.type,
        });

        // Show user-friendly error message
        let userMessage = "Gagal mengupload bukti pembayaran";
        if (error.message.includes("HTTP 413")) {
          userMessage = "File terlalu besar. Maksimal 5MB.";
        } else if (error.message.includes("HTTP 400")) {
          userMessage =
            "Format file tidak didukung. Gunakan file gambar (JPG, PNG).";
        } else if (error.message.includes("HTTP 401")) {
          userMessage = "Sesi login telah berakhir. Silakan login kembali.";
        } else if (error.message.includes("HTTP 404")) {
          userMessage = "Tiket tidak ditemukan. Silakan refresh halaman.";
        } else if (error.message.includes("Network")) {
          userMessage = "Koneksi bermasalah. Periksa internet Anda.";
        }

        alert(`${userMessage}\n\nDetail error: ${error.message}`);
        setUploadProgress(0);
      }
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">
        Pilih Metode Pembayaran
      </h3>

      <div className="grid grid-cols-1 gap-3">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;

          return (
            <div
              key={method.id}
              className={`relative rounded-lg border-2 cursor-pointer transition-all ${
                isSelected
                  ? `${method.color} border-opacity-100`
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => {
                handleMethodSelect(method.id);
                if (method.id === "qr_code" && ticketData) {
                  setShowQRPayment(true);
                }
              }}
            >
              <div className="p-4">
                <div className="flex items-center">
                  <div
                    className={`flex-shrink-0 ${
                      isSelected ? method.iconColor : "text-gray-400"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="ml-3 flex-1">
                    <div
                      className={`text-sm font-medium ${
                        isSelected ? "text-gray-900" : "text-gray-700"
                      }`}
                    >
                      {method.name}
                    </div>
                    <div
                      className={`text-sm ${
                        isSelected ? "text-gray-600" : "text-gray-500"
                      }`}
                    >
                      {method.description}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        isSelected
                          ? "bg-blue-600 border-blue-600"
                          : "border-gray-300"
                      }`}
                    >
                      {isSelected && (
                        <div className="w-full h-full rounded-full bg-white scale-50"></div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Instructions */}
      {selectedMethod && selectedMethod !== "qr_code" && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-3">
            Instruksi Pembayaran:
          </h4>

          {selectedMethod === "bank_transfer" && (
            <div className="space-y-3">
              <div className="text-sm text-gray-600">
                Transfer ke rekening berikut:
              </div>
              <div className="bg-white p-3 rounded border">
                <div className="text-sm">
                  <div className="font-medium">Bank BCA</div>
                  <div>No. Rekening: 1234567890</div>
                  <div>Atas Nama: PT E-Tiket Indonesia</div>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                Setelah transfer, upload bukti pembayaran di bawah ini
              </div>
            </div>
          )}

          {selectedMethod === "cash_on_location" && (
            <div className="text-sm text-gray-600">
              • Pembayaran dilakukan saat keberangkatan
              <br />
              • Datang 30 menit sebelum jadwal keberangkatan
              <br />
              • Siapkan uang pas sesuai total pembayaran
              <br />• Tunjukkan tiket booking kepada petugas
            </div>
          )}
        </div>
      )}

      {/* Upload Payment Proof */}
      {selectedMethod === "bank_transfer" && (
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Bukti Pembayaran *
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="payment-proof"
            />
            <label htmlFor="payment-proof" className="cursor-pointer">
              <FiUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-sm text-gray-600">
                Klik untuk upload atau drag & drop
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG, JPEG hingga 5MB
              </p>
            </label>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="mt-4">
                <div className="bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {uploadProgress}% uploaded
                </p>
              </div>
            )}

            {paymentProof && (
              <div className="mt-4 flex items-center justify-center text-green-600">
                <FiCheck className="mr-2" />
                <span className="text-sm">File berhasil diupload</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Code Payment Modal */}
      {showQRPayment && (
        <QRCodePayment
          ticketData={ticketData}
          onPaymentComplete={(paymentData) => {
            setShowQRPayment(false);
            if (onPaymentComplete) {
              onPaymentComplete(paymentData);
            }
          }}
          onClose={() => setShowQRPayment(false)}
        />
      )}
    </div>
  );
};

export default PaymentMethodSelector;
