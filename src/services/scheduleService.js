import api from "./api";

class ScheduleService {
  // Get all schedules (public)
  async getSchedules(filters = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters to query params
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/schedule?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get schedule by ID
  async getScheduleById(id) {
    try {
      const response = await api.get(`/schedule/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create new schedule (admin only)
  async createSchedule(scheduleData) {
    try {
      const response = await api.post("/schedule", scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update schedule (admin only)
  async updateSchedule(id, scheduleData) {
    try {
      const response = await api.put(`/schedule/${id}`, scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete schedule (admin only)
  async deleteSchedule(id) {
    try {
      const response = await api.delete(`/schedule/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Bulk delete schedules (admin only)
  async bulkDeleteSchedules(scheduleIds) {
    try {
      const response = await api.delete("/schedule/bulk/delete", {
        data: { scheduleIds },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get schedule statistics (admin only)
  async getScheduleStats() {
    try {
      const response = await api.get("/schedule/admin/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get staff schedule statistics (staff only)
  async getStaffScheduleStats() {
    try {
      const response = await api.get("/schedule/staff/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Search schedules with specific criteria
  async searchSchedules({ from, to, date, time }) {
    try {
      const params = new URLSearchParams();

      if (from) params.append("route_from", from);
      if (to) params.append("route_to", to);
      if (date) params.append("departure_date", date);
      if (time) params.append("departure_time", time);
      params.append("status", "active");

      const response = await api.get(`/schedules?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get available routes
  async getAvailableRoutes() {
    try {
      // Return mock data for now, can be replaced with API call later
      return {
        success: true,
        data: {
          routes: ["Kendari", "Pulau Bokori"],
        },
      };
    } catch (error) {
      return {
        success: false,
        message: "Gagal memuat rute",
      };
    }
  }

  // Get available departure times
  async getAvailableTimes() {
    try {
      // Return mock data for now, can be replaced with API call later
      return {
        success: true,
        data: {
          times: ["08:00", "10:00", "12:00", "14:00", "16:00"],
        },
      };
    } catch (error) {
      return {
        success: false,
        message: "Gagal memuat waktu keberangkatan",
      };
    }
  }

  // User schedule management methods
  async getUserSchedules(filters = {}) {
    try {
      const params = new URLSearchParams();

      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(
        `/schedule/user/my-schedules?${params.toString()}`
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async createUserSchedule(scheduleData) {
    try {
      const response = await api.post("/schedule/user", scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateUserSchedule(id, scheduleData) {
    try {
      const response = await api.put(`/schedule/user/${id}`, scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async deleteUserSchedule(id) {
    try {
      const response = await api.delete(`/schedule/user/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new ScheduleService();
