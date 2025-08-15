import api from "./api";

class PaymentConfigService {
  // Get all payment configurations (admin only)
  async getAllConfigs() {
    try {
      const response = await api.get("/payment-configs");
      return response.data;
    } catch (error) {
      console.error("Get all payment configs error:", error);
      throw error;
    }
  }

  // Get active payment configurations (public)
  async getActiveConfigs() {
    try {
      const response = await api.get("/payment-configs/active");
      return response.data;
    } catch (error) {
      console.error("Get active payment configs error:", error);
      throw error;
    }
  }

  // Get payment configuration by ID
  async getConfigById(id) {
    try {
      const response = await api.get(`/payment-configs/${id}`);
      return response.data;
    } catch (error) {
      console.error("Get payment config by ID error:", error);
      throw error;
    }
  }

  // Create new payment configuration
  async createConfig(configData) {
    try {
      console.log("Sending payment config data:", configData);
      const response = await api.post("/payment-configs", configData);
      return response.data;
    } catch (error) {
      console.error("Create payment config error:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    }
  }

  // Update payment configuration
  async updateConfig(id, configData) {
    try {
      const response = await api.put(`/payment-configs/${id}`, configData);
      return response.data;
    } catch (error) {
      console.error("Update payment config error:", error);
      throw error;
    }
  }

  // Delete payment configuration
  async deleteConfig(id) {
    try {
      const response = await api.delete(`/payment-configs/${id}`);
      return response.data;
    } catch (error) {
      console.error("Delete payment config error:", error);
      throw error;
    }
  }

  // Toggle payment configuration status
  async toggleStatus(id) {
    try {
      const response = await api.patch(`/payment-configs/${id}/toggle`);
      return response.data;
    } catch (error) {
      console.error("Toggle payment config status error:", error);
      throw error;
    }
  }
}

export default new PaymentConfigService();
