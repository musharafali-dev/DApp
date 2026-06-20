import api from './api';

export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getUsers: async (params) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  updateUserStatus: async (userId, status) => {
    const response = await api.put(`/admin/users/${userId}/status`, { status });
    return response.data;
  },

  verifySeller: async (sellerAddress) => {
    const response = await api.post('/admin/verify-seller', { sellerAddress });
    return response.data;
  },

  getDisputes: async () => {
    const response = await api.get('/admin/disputes');
    return response.data;
  },

  getFlaggedReviews: async () => {
    const response = await api.get('/admin/flagged-reviews');
    return response.data;
  },

  handleFlaggedReview: async (reviewId, action) => {
    const response = await api.put(`/admin/flagged-reviews/${reviewId}`, { action });
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  },

  getSystemHealth: async () => {
    const response = await api.get('/admin/system-health');
    return response.data;
  }
};
