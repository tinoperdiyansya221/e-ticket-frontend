import React, { useState, useEffect } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiToggleLeft,
  FiToggleRight,
  FiCreditCard,
  FiDollarSign,
  FiSquare,
  FiX,
  FiSave,
  FiAlertTriangle,
} from "react-icons/fi";
import paymentConfigService from "../../services/paymentConfigService";

const AdminPayments = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [deleteConfig, setDeleteConfig] = useState(null);
  const [formData, setFormData] = useState({
    payment_type: "bank_transfer",
    provider_name: "",
    account_number: "",
    account_name: "",
    qr_code_data: "",
    qr_code_image: "",
    is_active: true,
    instructions: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [qrPreview, setQrPreview] = useState(null);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const response = await paymentConfigService.getAllConfigs();
      console.log("Payment configs response:", response);
      setConfigs(response.data || []);
    } catch (error) {
      console.error("Failed to load payment configs:", error);
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      payment_type: "bank_transfer",
      provider_name: "",
      account_number: "",
      account_name: "",
      qr_code_data: "",
      qr_code_image: "",
      is_active: true,
      instructions: "",
    });
    setErrors({});
    setEditingConfig(null);
    setQrPreview(null);
  };

  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (config) => {
    setFormData({
      payment_type: config.payment_type,
      provider_name: config.provider_name,
      account_number: config.account_number || "",
      account_name: config.account_name,
      qr_code_data: config.qr_code_data || "",
      qr_code_image: config.qr_code_image || "",
      is_active: config.is_active,
      instructions: config.instructions || "",
    });

    // Set preview untuk QR code yang sudah ada
    if (config.qr_code_image) {
      setQrPreview(config.qr_code_image);
    } else {
      setQrPreview(null);
    }

    setEditingConfig(config);
    setShowModal(true);
  };

  // Fungsi untuk handle upload gambar QR
  const handleQrImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target.result;
        setFormData((prev) => ({
          ...prev,
          qr_code_image: base64String,
        }));
        setQrPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.payment_type) {
      newErrors.payment_type = "Tipe pembayaran wajib diisi";
    }

    if (!formData.provider_name.trim()) {
      newErrors.provider_name = "Nama penyedia wajib diisi";
    }

    if (formData.payment_type === "bank_transfer") {
      if (!formData.account_number.trim()) {
        newErrors.account_number = "Nomor rekening wajib diisi";
      }
      if (!formData.account_name.trim()) {
        newErrors.account_name = "Nama akun wajib diisi";
      }
    }

    if (formData.payment_type === "qr_code") {
      if (!formData.qr_code_image && !editingConfig?.qr_code_image) {
        newErrors.qr_code_image = "Gambar kode QR wajib diisi";
      }
      if (!formData.account_name.trim()) {
        newErrors.account_name = "Nama merchant wajib diisi";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      if (editingConfig) {
        await paymentConfigService.updateConfig(editingConfig.id, formData);
      } else {
        await paymentConfigService.createConfig(formData);
      }

      setShowModal(false);
      resetForm();
      loadConfigs();
    } catch (error) {
      console.error("Failed to save payment config:", error);
      // Handle error appropriately
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfig) return;

    try {
      await paymentConfigService.deleteConfig(deleteConfig.id);
      setShowDeleteModal(false);
      setDeleteConfig(null);
      loadConfigs();
    } catch (error) {
      console.error("Failed to delete payment config:", error);
    }
  };

  const handleToggleStatus = async (config) => {
    try {
      await paymentConfigService.toggleStatus(config.id);
      loadConfigs();
    } catch (error) {
      console.error("Failed to toggle status:", error);
    }
  };

  const getPaymentTypeIcon = (type) => {
    switch (type) {
      case "bank_transfer":
        return <FiCreditCard className="w-4 h-4 text-blue-600" />;
      case "qr_code":
        return <FiSquare className="w-4 h-4 text-green-600" />;
      default:
        return <FiDollarSign className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPaymentTypeLabel = (type) => {
    switch (type) {
      case "bank_transfer":
        return "Bank Transfer";
      case "qr_code":
        return "QR Code";
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Metode Pembayaran</h1>
          <p className="text-gray-600">
            Kelola konfigurasi pembayaran untuk platform Anda
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <FiPlus className="w-4 h-4" />
          Tambah Metode Pembayaran
        </button>
      </div>

      {/* Payment Configs Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metode Pembayaran
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Penyedia
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Detail Akun
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {configs.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    <FiDollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Belum ada metode pembayaran yang dikonfigurasi</p>
                    <p className="text-sm">
                      Tambahkan metode pembayaran pertama Anda untuk memulai
                    </p>
                  </td>
                </tr>
              ) : (
                configs.map((config) => (
                  <tr key={config.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg">
                            {getPaymentTypeIcon(config.payment_type)}
                          </div>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {getPaymentTypeLabel(config.payment_type)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {config.provider_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">{config.account_name}</div>
                        {config.account_number && (
                          <div className="text-gray-500">
                            {config.account_number}
                          </div>
                        )}
                        {config.payment_type === "qr_code" &&
                          config.qr_code_image && (
                            <div className="mt-1">
                              <img
                                src={config.qr_code_image}
                                alt="QR Code"
                                className="w-16 h-16 object-contain border border-gray-300 rounded"
                              />
                            </div>
                          )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(config)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          config.is_active
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                        }`}
                      >
                        {config.is_active ? (
                          <>
                            <FiToggleRight className="w-3 h-3" />
                            Aktif
                          </>
                        ) : (
                          <>
                            <FiToggleLeft className="w-3 h-3" />
                            Nonaktif
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(config)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfig(config);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {editingConfig ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Payment Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipe Pembayaran *
                </label>
                <select
                  name="payment_type"
                  value={formData.payment_type}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                    errors.payment_type ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="bank_transfer">Transfer Bank</option>
                  <option value="qr_code">Kode QR (QRIS)</option>
                </select>
                {errors.payment_type && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.payment_type}
                  </p>
                )}
              </div>

              {/* Provider Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Penyedia *
                </label>
                <input
                  type="text"
                  name="provider_name"
                  value={formData.provider_name}
                  onChange={handleInputChange}
                  placeholder="contoh: BCA, Mandiri, DANA Bisnis"
                  className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                    errors.provider_name ? "border-red-300" : "border-gray-300"
                  }`}
                />
                {errors.provider_name && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.provider_name}
                  </p>
                )}
              </div>

              {/* Account Name / Merchant Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.payment_type === "qr_code"
                    ? "Nama Merchant"
                    : "Nama Akun"}{" "}
                  *
                </label>
                <input
                  type="text"
                  name="account_name"
                  value={formData.account_name}
                  onChange={handleInputChange}
                  placeholder={
                    formData.payment_type === "qr_code"
                      ? "contoh: Toko ABC"
                      : "contoh: John Doe"
                  }
                  className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                    errors.account_name ? "border-red-300" : "border-gray-300"
                  }`}
                />
                {errors.account_name && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.account_name}
                  </p>
                )}
              </div>

              {/* Account Number - Only for Bank Transfer */}
              {formData.payment_type === "bank_transfer" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Rekening *
                  </label>
                  <input
                    type="text"
                    name="account_number"
                    value={formData.account_number}
                    onChange={handleInputChange}
                    placeholder="contoh: 1234567890"
                    className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                      errors.account_number
                        ? "border-red-300"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.account_number && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.account_number}
                    </p>
                  )}
                </div>
              )}

              {/* QR Code Image Upload - Only for QR Code */}
              {formData.payment_type === "qr_code" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gambar Kode QR *
                  </label>
                  <div className="space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrImageUpload}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                        errors.qr_code_image
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                    />
                    {qrPreview && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Pratinjau:</p>
                        <img
                          src={qrPreview}
                          alt="Pratinjau Kode QR"
                          className="w-32 h-32 object-contain border border-gray-300 rounded"
                        />
                      </div>
                    )}
                  </div>
                  {errors.qr_code_image && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.qr_code_image}
                    </p>
                  )}
                </div>
              )}

              {/* Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instruksi
                </label>
                <textarea
                  name="instructions"
                  value={formData.instructions}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Instruksi pembayaran tambahan..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Active Status */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Aktif
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingConfig
                    ? "Perbarui"
                    : "Buat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <FiAlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Hapus Metode Pembayaran
                </h3>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus metode pembayaran "
              {deleteConfig?.provider_name}"? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfig(null);
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
