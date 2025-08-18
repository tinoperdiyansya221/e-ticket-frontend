import React, { useState, useEffect } from "react";
import {
  FiCreditCard,
  FiSmartphone,
  FiMapPin,
  FiCopy,
  FiCheck,
  FiClock,
  FiArrowLeft,
} from "react-icons/fi";
import paymentConfigService from "../services/paymentConfigService";

const PaymentMethodList = ({
  onMethodSelect,
  onBack,
  totalAmount,
  ticketData,
}) => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      setLoading(true);
      console.log("Loading payment methods..."); // Debug log
      const response = await paymentConfigService.getActiveConfigs();
      console.log("Payment methods response:", response); // Debug log

      if (response.success) {
        setPaymentMethods(response.data);
      } else {
        setError("Gagal memuat metode pembayaran");
      }
    } catch (err) {
      setError("Gagal memuat metode pembayaran");
      console.error("Payment methods error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentIcon = (type) => {
    switch (type) {
      case "bank_transfer":
        return FiCreditCard;
      case "qr_code":
        return FiSmartphone;
      default:
        return FiMapPin;
    }
  };

  const getPaymentColor = (type) => {
    switch (type) {
      case "bank_transfer":
        return "bg-green-50 border-green-200 text-green-700";
      case "qr_code":
        return "bg-blue-50 border-blue-200 text-blue-700";
      default:
        return "bg-orange-50 border-orange-200 text-orange-700";
    }
  };

  const getPaymentIconColor = (type) => {
    switch (type) {
      case "bank_transfer":
        return "text-green-600";
      case "qr_code":
        return "text-blue-600";
      default:
        return "text-orange-600";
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
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <FiArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <h3 className="text-lg font-medium text-gray-900">
            Pilih Metode Pembayaran
          </h3>
          <div></div>
        </div>
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <FiArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <h3 className="text-lg font-medium text-gray-900">
            Pilih Metode Pembayaran
          </h3>
          <div></div>
        </div>
        <div className="text-center py-8">
          <p className="text-red-600">{error}</p>
          <button
            onClick={loadPaymentMethods}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
        >
          <FiArrowLeft className="w-4 h-4" />
          Kembali
        </button>
        <h3 className="text-lg font-medium text-gray-900">
          Pilih Metode Pembayaran
        </h3>
        <div></div>
      </div>

      {/* Total Amount Display */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total Pembayaran:</span>
          <span className="text-xl font-bold text-gray-900">
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="space-y-3">
        {paymentMethods.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">
              Belum ada metode pembayaran yang tersedia
            </p>
          </div>
        ) : (
          paymentMethods.map((method) => {
            const Icon = getPaymentIcon(method.payment_type);
            const colorClass = getPaymentColor(method.payment_type);
            const iconColorClass = getPaymentIconColor(method.payment_type);

            return (
              <div
                key={method.id}
                className={`relative rounded-lg border-2 cursor-pointer transition-all hover:border-opacity-100 ${colorClass}`}
                onClick={() => onMethodSelect(method)}
              >
                <div className="p-4">
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 ${iconColorClass}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="ml-4 flex-1">
                      <h4 className="text-sm font-medium">
                        {method.provider_name}
                      </h4>
                      <p className="text-sm opacity-75">
                        {method.payment_type === "bank_transfer"
                          ? "Transfer Bank"
                          : "Scan QR Code"}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <div className="w-4 h-4 border-2 border-current rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cash on Location Option */}
      <div className="mt-4">
        <div
          className="relative rounded-lg border-2 cursor-pointer transition-all hover:border-gray-300 bg-orange-50 border-orange-200 text-orange-700"
          onClick={() =>
            onMethodSelect({
              payment_type: "cash_on_location",
              provider_name: "Bayar Di Tempat",
            })
          }
        >
          <div className="p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0 text-orange-600">
                <FiMapPin className="w-6 h-6" />
              </div>
              <div className="ml-4 flex-1">
                <h4 className="text-sm font-medium">Bayar Di Tempat</h4>
                <p className="text-sm opacity-75">Bayar saat keberangkatan</p>
              </div>
              <div className="flex-shrink-0">
                <div className="w-4 h-4 border-2 border-current rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodList;
