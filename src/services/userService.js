import api from "./api";

const userService = {
  // Get all users with filtering
  getAllUsers: async (params = {}) => {
    const queryParams = new URLSearchParams();

    if (params.role && params.role !== "all") {
      queryParams.append("role", params.role);
    }
    if (params.search) {
      queryParams.append("search", params.search);
    }
    if (params.page) {
      queryParams.append("page", params.page);
    }
    if (params.limit) {
      queryParams.append("limit", params.limit);
    }
    if (params.isActive !== undefined) {
      queryParams.append("isActive", params.isActive);
    }

    const url = `/users${
      queryParams.toString() ? `?${queryParams.toString()}` : ""
    }`;
    const response = await api.get(url);
    return response.data;
  },

  // Get user by ID
  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Create new user
  createUser: async (userData) => {
    const response = await api.post("/users", userData);
    return response.data;
  },

  // Update user
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Toggle user status
  toggleUserStatus: async (id) => {
    const response = await api.patch(`/users/${id}/toggle-status`);
    return response.data;
  },

  // Get user statistics
  getUserStats: async () => {
    const response = await api.get("/users/stats");
    return response.data;
  },
};

export default userService;
