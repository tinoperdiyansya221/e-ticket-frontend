import api from "./api";

class AuthService {
  // Login user
  async login(phone, password) {
    try {
      const response = await api.post("/auth/login", {
        phone,
        password,
      });

      if (response.data.success) {
        const { tokens, user } = response.data.data;
        localStorage.setItem("token", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);
        localStorage.setItem("user", JSON.stringify(user));
        return { success: true, data: { token: tokens.accessToken, user } };
      }

      return { success: false, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await api.post("/auth/register", userData);

      if (response.data.success) {
        const { tokens, user } = response.data.data;
        localStorage.setItem("token", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);
        localStorage.setItem("user", JSON.stringify(user));
        return { success: true, data: { token: tokens.accessToken, user } };
      }

      return { success: false, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    }
  }

  // Logout user
  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
  }

  // Get current user
  getCurrentUser() {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem("token");
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Check if user has specific role
  hasRole(role) {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  // Get user profile
  async getProfile() {
    try {
      const response = await api.get("/auth/profile");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await api.put("/auth/profile", profileData);

      if (response.data.success) {
        // Update local storage with new user data
        const updatedUser = response.data.data;
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get user statistics (admin only)
  async getUserStats() {
    try {
      const response = await api.get("/auth/admin/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new AuthService();
