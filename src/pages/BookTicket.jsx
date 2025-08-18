import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import scheduleService from "../services/scheduleService";
import ticketService from "../services/ticketService";
import PaymentMethodSelector from "../components/PaymentMethodSelector";
import PaymentMethodList from "../components/PaymentMethodList";
import QRPaymentDetail from "../components/QRPaymentDetail";
import BankTransferDetail from "../components/BankTransferDetail";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiUser,
  FiPhone,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";

const BookTicket = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    passenger_name: user?.name || "",
    passenger_phone: user?.phone || "",
    passenger_count: 1,
    payment_method: "cash_on_location",
    payment_proof: "",
    payment_config_id: null,
  });
  const [currentStep, setCurrentStep] = useState("form"); // form, payment_methods, payment_detail
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [createdTicket, setCreatedTicket] = useState(null);

  useEffect(() => {
    loadSchedule();
  }, [scheduleId]);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const response = await scheduleService.getScheduleById(scheduleId);

      if (response.success) {
        setSchedule(response.data);
      } else {
        setError(response.message || "Jadwal tidak ditemukan");
      }
    } catch (err) {
      setError("Gagal memuat jadwal");
      console.error("Schedule error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "passenger_count" ? parseInt(value) || 1 : value,
    }));

    // Clear validation errors
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handlePaymentMethodChange = (method) => {
    setFormData((prev) => ({
      ...prev,
      payment_method: method,
    }));
  };

  const handlePaymentProofChange = (proof) => {
    setFormData((prev) => ({
      ...prev,
      payment_proof: proof,
    }));
  };

  const handlePaymentProofUpload = (proofData) => {
    setFormData((prev) => ({
      ...prev,
      payment_proof: proofData,
    }));
  };

  const handleQRPaymentComplete = (paymentData) => {
    setFormData((prev) => ({
      ...prev,
      payment_method: "qr_code",
      payment_proof: paymentData.payment_proof,
    }));
    // Auto submit after QR payment
    setTimeout(() => {
      handleSubmit({ preventDefault: () => {} });
    }, 1000);
  };

  const handlePaymentMethodSelect = async (method) => {
    setSelectedPaymentMethod(method);
    setFormData((prev) => ({
      ...prev,
      payment_method: method.payment_type || "cash_on_location",
      payment_config_id: method.id || null,
    }));
    
    if (method.payment_type === "cash_on_location") {
      // Langsung submit untuk pembayaran di tempat
      setTimeout(() => {
        handleSubmit({ preventDefault: () => {} });
      }, 100);
    } else {
      // Untuk bank transfer dan QR payment, langsung ke payment detail tanpa membuat tiket dulu
      setCurrentStep("payment_detail");
    }
  };
  
  // Fungsi baru untuk membuat tiket setelah upload berhasil
  const createTicketAfterPayment = async (paymentProof) => {
    setBooking(true);
    setError("");
    
    try {
      const bookingData = {
        schedule_id: parseInt(scheduleId),
        ...formData,
        payment_proof: paymentProof,
      };
      
      const response = await ticketService.bookTicket(bookingData);
      
      if (response.success) {
        setCreatedTicket(response.data);
        navigate(`/tickets/${response.data.id}`, {
          state: { message: "Tiket berhasil dipesan! Menunggu verifikasi pembayaran." },
        });
      } else {
        setError(response.message || "Pemesanan gagal");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Pemesanan gagal");
      console.error("Booking error:", err);
    } finally {
      setBooking(false);
    }
  };

  const handlePaymentComplete = async (paymentData) => {
    // Buat tiket setelah upload bukti pembayaran berhasil
    await createTicketAfterPayment(paymentData.payment_proof || paymentData.proof_image);
  };

  const goToPaymentMethods = () => {
    if (validateForm()) {
      setCurrentStep("payment_methods");
    }
  };

  const backToForm = () => {
    setCurrentStep("form");
    setSelectedPaymentMethod(null);
  };

  const backToPaymentMethods = () => {
    setCurrentStep("payment_methods");
    setSelectedPaymentMethod(null);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.passenger_name.trim()) {
      errors.passenger_name = "Nama penumpang wajib diisi";
    }

    if (!formData.passenger_phone.trim()) {
      errors.passenger_phone = "Nomor telepon wajib diisi";
    } else if (!/^08\d{8,11}$/.test(formData.passenger_phone)) {
      errors.passenger_phone =
        "Nomor telepon harus dimulai dengan 08 dan terdiri dari 10-13 digit";
    }

    if (formData.passenger_count < 1) {
      errors.passenger_count = "Minimal 1 penumpang diperlukan";
    } else if (formData.passenger_count > schedule?.available_seats) {
      errors.passenger_count = `Hanya ${schedule?.available_seats} kursi tersedia`;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setBooking(true);
    setError("");

    try {
      const bookingData = {
        schedule_id: parseInt(scheduleId),
        ...formData,
      };

      const response = await ticketService.bookTicket(bookingData);

      if (response.success) {
        // Redirect to ticket details
        navigate(`/tickets/${response.data.id}`, {
          state: { message: "Tiket berhasil dipesan!" },
        });
      } else {
        setError(response.message || "Pemesanan gagal");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Pemesanan gagal");
      console.error("Booking error:", err);
    } finally {
      setBooking(false);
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
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getTotalPrice = () => {
    // Sistem pricing baru:
    // Jika ≤5 orang: sistem carter (100.000)
    // Jika >5 orang: hitung per orang (20.000 per orang)
    const pricePerPerson = 20000;
    const charterPrice = 100000;
    return formData.passenger_count <= 5
      ? charterPrice
      : pricePerPerson * formData.passenger_count;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !schedule) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Jadwal Tidak Ditemukan
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate("/schedules")}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Jadwal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Pesan Tiket Kapal
            </h1>
            <p className="text-gray-600">
              Lengkapi pemesanan untuk jadwal yang dipilih
            </p>
          </div>
          <button
            onClick={() => navigate("/schedules")}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            Back to Schedules
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Step 1: Passenger Information Form */}
          {currentStep === "form" && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-6">
                Informasi Penumpang
              </h2>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={(e) => { e.preventDefault(); goToPaymentMethods(); }} className="space-y-6">
                {/* Passenger Name */}
                <div>
                  <label
                    htmlFor="passenger_name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Nama Penumpang
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUser className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="passenger_name"
                      name="passenger_name"
                      type="text"
                      required
                      value={formData.passenger_name}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.passenger_name
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="Masukkan nama penumpang"
                    />
                  </div>
                  {validationErrors.passenger_name && (
                    <p className="mt-1 text-sm text-red-600">
                      {validationErrors.passenger_name}
                    </p>
                  )}
                </div>

                {/* Passenger Phone */}
                <div>
                  <label
                    htmlFor="passenger_phone"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Nomor Telepon
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiPhone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="passenger_phone"
                      name="passenger_phone"
                      type="tel"
                      required
                      value={formData.passenger_phone}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.passenger_phone
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="08123456789"
                    />
                  </div>
                  {validationErrors.passenger_phone && (
                    <p className="mt-1 text-sm text-red-600">
                      {validationErrors.passenger_phone}
                    </p>
                  )}
                </div>

                {/* Passenger Count */}
                <div>
                  <label
                    htmlFor="passenger_count"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Jumlah Penumpang
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiUsers className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="passenger_count"
                      name="passenger_count"
                      type="number"
                      min="1"
                      max={schedule?.available_seats || 1}
                      required
                      value={formData.passenger_count}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.passenger_count
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  {validationErrors.passenger_count && (
                    <p className="mt-1 text-sm text-red-600">
                      {validationErrors.passenger_count}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    Maksimal {schedule?.available_seats} penumpang tersedia
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={booking || schedule?.available_seats === 0}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {booking ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Memproses...
                    </div>
                  ) : (
                    "Lanjut ke Pembayaran"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Payment Method Selection */}
          {currentStep === "payment_methods" && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Pilih Metode Pembayaran
                </h2>
                <button
                  onClick={backToForm}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <FiArrowLeft className="w-4 h-4 mr-2" />
                  Kembali
                </button>
              </div>
              
              <PaymentMethodList
                totalAmount={getTotalPrice()}
                onMethodSelect={handlePaymentMethodSelect}
                onBack={backToForm}
              />
            </div>
          )}

          {/* Step 3: Payment Detail */}
          {currentStep === "payment_detail" && selectedPaymentMethod && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Detail Pembayaran
                </h2>
                <button
                  onClick={backToPaymentMethods}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <FiArrowLeft className="w-4 h-4 mr-2" />
                  Kembali
                </button>
              </div>
              
              {selectedPaymentMethod.payment_type === "qr_code" && (
                <QRPaymentDetail
                  paymentConfig={selectedPaymentMethod}
                  totalAmount={getTotalPrice()}
                  formData={formData}
                  onPaymentProofUpload={handlePaymentProofUpload}
                  onPaymentComplete={handlePaymentComplete}
                />
              )}
              
              {selectedPaymentMethod.payment_type === "bank_transfer" && (
                <BankTransferDetail
                  paymentConfig={selectedPaymentMethod}
                  totalAmount={getTotalPrice()}
                  formData={formData}
                  onPaymentProofUpload={handlePaymentProofUpload}
                  onPaymentComplete={handlePaymentComplete}
                />
              )}
            </div>
          )}
        </div>

        {/* Schedule Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Detail Jadwal
            </h2>

            {schedule && (
              <div className="space-y-4">
                {/* Route */}
                <div className="flex items-center justify-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <FiMapPin className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                    <div className="font-medium text-gray-900">
                      {schedule.route_from}
                    </div>
                  </div>
                  <FiArrowRight className="w-5 h-5 text-gray-400" />
                  <div className="text-center">
                    <FiMapPin className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                    <div className="font-medium text-gray-900">
                      {schedule.route_to}
                    </div>
                  </div>
                </div>

                {/* Schedule Info */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <FiCalendar className="w-4 h-4 mr-2" />
                      Tanggal
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {formatDate(schedule.departure_date)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <FiClock className="w-4 h-4 mr-2" />
                      Waktu
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {schedule.departure_time}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <FiUsers className="w-4 h-4 mr-2" />
                      Tersedia
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {schedule.available_seats} kursi
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-600">
                      <FiDollarSign className="w-4 h-4 mr-2" />
                      Sistem Harga
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {formData.passenger_count <= 5
                        ? "Carter (≤5 orang)"
                        : "Per Orang (>5 orang)"}
                    </div>
                  </div>
                </div>

                {/* Total Calculation */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="bg-blue-50 p-3 rounded-lg mb-3">
                    <div className="text-xs text-blue-600 font-medium mb-1">
                      Sistem Pricing:
                    </div>
                    <div className="text-xs text-blue-700">
                      • ≤5 orang: Carter Rp 100.000
                    </div>
                    <div className="text-xs text-blue-700">
                      • 5 orang: Rp 20.000/orang
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">
                      {formData.passenger_count} penumpang
                    </span>
                    <span className="text-sm text-gray-900">
                      {formData.passenger_count <= 5
                        ? "Sistem Carter"
                        : `Rp 20.000 × ${formData.passenger_count}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-medium text-gray-900">
                      Total
                    </span>
                    <span className="text-lg font-bold text-blue-600">
                      {formatCurrency(getTotalPrice())}
                    </span>
                  </div>
                </div>

                {/* Description */}
                {schedule.description && (
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-2">
                      Deskripsi
                    </h3>
                    <p className="text-sm text-gray-600">
                      {schedule.description}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookTicket;
