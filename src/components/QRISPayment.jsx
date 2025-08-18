import React, { useState } from "react";
import { FiUpload, FiImage } from "react-icons/fi";

const QRISPayment = ({
  paymentConfig,
  totalAmount,
  bookingData,
  onPaymentProof,
}) => {
  const [proofImage, setProofImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleProofUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);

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
          const fileUrl = `https://e-ticket.duckdns.org${result.data.payment_proof}`;
          setProofImage(fileUrl);

          // Call onPaymentProof with the uploaded file URL
          await onPaymentProof({
            payment_method: "qris",
            payment_config_id: paymentConfig.id,
            proof_image: result.data.payment_proof,
            amount: totalAmount,
          });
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
      } finally {
        setUploading(false);
      }
    }
  };

  const submitPaymentProof = async () => {
    if (!proofImage) {
      alert("Silakan upload bukti pembayaran terlebih dahulu");
      return;
    }

    // Payment proof already uploaded in handleProofUpload
    // This function can be used for additional confirmation if needed
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">
        Pembayaran QRIS - {paymentConfig.provider_name}
      </h3>

      {/* QR Code Display */}
      <div className="text-center mb-6">
        <div className="inline-block border-2 border-gray-300 rounded-lg p-4">
          <img
            src={paymentConfig.qr_code_image}
            alt="QR Code DANA Bisnis"
            className="max-w-64 max-h-64 mx-auto"
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Scan QR code dengan aplikasi DANA
        </p>
      </div>

      {/* Payment Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-blue-800 mb-2">
          Instruksi Pembayaran:
        </h4>
        <ol className="text-sm text-blue-700 space-y-1">
          <li>1. Buka aplikasi DANA</li>
          <li>2. Scan QR code di atas</li>
          <li>
            3. Masukkan nominal:{" "}
            <strong>Rp {totalAmount.toLocaleString("id-ID")}</strong>
          </li>
          <li>4. Konfirmasi pembayaran</li>
          <li>5. Screenshot bukti pembayaran</li>
          <li>6. Upload bukti pembayaran di bawah ini</li>
        </ol>
      </div>

      {/* Upload Proof */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <FiImage className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h4 className="text-lg font-medium text-gray-700 mb-2">
          Upload Bukti Pembayaran
        </h4>
        <p className="text-sm text-gray-500 mb-4">
          Upload screenshot bukti transfer dari aplikasi DANA
        </p>

        <input
          type="file"
          accept="image/*"
          onChange={handleProofUpload}
          className="hidden"
          id="proof-upload"
        />

        <label
          htmlFor="proof-upload"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
        >
          <FiUpload className="w-4 h-4 mr-2" />
          Pilih Gambar
        </label>

        {proofImage && (
          <div className="mt-4">
            <img
              src={proofImage}
              alt="Bukti Pembayaran"
              className="max-w-48 max-h-48 mx-auto border rounded-lg"
            />
            <button
              onClick={submitPaymentProof}
              disabled={uploading}
              className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {uploading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRISPayment;
