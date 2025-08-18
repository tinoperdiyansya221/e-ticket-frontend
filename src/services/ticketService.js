import api from "./api";

class TicketService {
  // Book a ticket
  async bookTicket(bookingData) {
    try {
      // Use longer timeout for requests with payment proof (file uploads)
      const hasPaymentProof = bookingData.payment_proof;
      const config = hasPaymentProof ? { timeout: 60000 } : {};
      
      const response = await api.post("/tickets/book", bookingData, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get user's tickets
  async getUserTickets() {
    try {
      const response = await api.get("/tickets/my-tickets");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get ticket by ID
  async getTicketById(id) {
    try {
      const response = await api.get(`/tickets/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Cancel ticket
  async cancelTicket(id, reason = "User requested cancellation") {
    try {
      const response = await api.put(`/tickets/${id}/cancel`, {
        cancellation_reason: reason,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update payment status
  async updatePaymentStatus(id, paymentData) {
    try {
      const response = await api.put(`/tickets/${id}/payment`, paymentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin update payment status
  async adminUpdatePaymentStatus(id, status) {
    try {
      console.log("Sending PUT request to:", `/tickets/${id}/payment-status`);
      console.log("Request payload:", { payment_status: status });
      const response = await api.put(`/tickets/${id}/payment-status`, {
        payment_status: status,
      });
      console.log("Response received:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error in adminUpdatePaymentStatus:", error);
      throw error;
    }
  }

  // Get pending payments for admin verification
  async getPendingPayments() {
    try {
      const response = await api.get("/tickets/admin/all", {
        params: {
          payment_status: "pending",
          limit: 100,
          sortBy: "booking_date",
          sortOrder: "DESC"
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error getting pending payments:", error);
      throw error;
    }
  }

  // Get ticket by code (for checking before validation)
  async getTicketByCode(ticketCode) {
    try {
      const response = await api.get(`/tickets/code/${ticketCode}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Validate ticket (staff/admin only)
  async validateTicket(ticketCode) {
    try {
      const response = await api.post("/tickets/validate", {
        ticket_code: ticketCode,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Process cash payment for cash_on_location tickets
  async processCashPayment(ticketCode) {
    try {
      const response = await api.post("/tickets/cash-payment", {
        ticket_code: ticketCode,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get all tickets (admin/staff only)
  async getAllTickets(filters = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters to query params
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/tickets/admin/all?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get tickets with filters (staff/admin)
  async getTickets(filters = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters to query params
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/tickets/admin/all?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get ticket statistics (admin only)
  async getTicketStats() {
    try {
      const response = await api.get("/tickets/admin/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get analytics data
  async getAnalytics(period = '7d') {
    try {
      const response = await api.get(`/tickets/admin/analytics?period=${period}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get staff statistics (staff/admin only)
  async getStaffStats() {
    try {
      const response = await api.get("/tickets/staff/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get today's tickets for staff validation
  async getTodayTickets(filters = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters to query params
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/tickets/staff/today?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Download ticket as PDF (placeholder for future implementation)
  async downloadTicket(id) {
    try {
      // This would typically return a blob for PDF download
      const response = await api.get(`/tickets/${id}/download`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get ticket status options
  getTicketStatuses() {
    return [
      { value: "pending", label: "Pending", color: "yellow" },
      { value: "confirmed", label: "Confirmed", color: "green" },
      { value: "cancelled", label: "Cancelled", color: "red" },
      { value: "used", label: "Used", color: "blue" },
      { value: "expired", label: "Expired", color: "gray" },
    ];
  }

  // Get payment status options
  getPaymentStatuses() {
    return [
      { value: "pending", label: "Pending", color: "yellow" },
      { value: "paid", label: "Paid", color: "green" },
      { value: "failed", label: "Failed", color: "red" },
      { value: "refunded", label: "Refunded", color: "blue" },
    ];
  }

  // Delete cancelled ticket
  async deleteTicket(id) {
    try {
      const response = await api.delete(`/tickets/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin delete ticket (for expired and cancelled tickets)
  async adminDeleteTicket(id) {
    try {
      const response = await api.delete(`/tickets/admin/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Bulk delete cancelled tickets (admin only)
  async bulkDeleteCancelledTickets() {
    try {
      const response = await api.delete("/tickets/admin/cleanup");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Format ticket code for display
  formatTicketCode(code) {
    if (!code) return "";
    // Format as XXXX-XXXX-XXXX
    return code.replace(/(\w{4})(\w{4})(\w{4})/, "$1-$2-$3");
  }

  // Generate QR code URL for ticket
  getQRCodeUrl(qrCode) {
    if (!qrCode) return null;
    // Check if qrCode already contains the data URL prefix
    if (qrCode.startsWith("data:image/png;base64,")) {
      return qrCode;
    }
    return `data:image/png;base64,${qrCode}`;
  }
}

export default new TicketService();
