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

  updateUserStatus: async (userId, data) => {
    const response = await api.put(`/admin/users/${userId}/status`, data);
    return response.data;
  },

  updateUserRole: async (userId, roles) => {
    const response = await api.put(`/admin/users/${userId}/role`, { roles });
    return response.data;
  },

  verifySeller: async (walletAddress) => {
    const response = await api.post('/admin/verify-seller', { walletAddress });
    return response.data;
  },

  getVerificationRequests: async () => {
    const response = await api.get('/admin/verification-requests');
    return response.data;
  },

  handleVerificationRequest: async (requestId, status, rejectionReason = '') => {
    const response = await api.put(`/admin/verification-requests/${requestId}`, { status, rejectionReason });
    return response.data;
  },

  getDisputes: async () => {
    const response = await api.get('/admin/disputes');
    return response.data;
  },

  resolveDispute: async (disputeId, data) => {
    const response = await api.post(`/admin/disputes/${disputeId}/resolve`, data);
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

  updateProductStatus: async (productId, status) => {
    const response = await api.put(`/admin/products/${productId}/status`, { status });
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  },

  getSystemHealth: async () => {
    const response = await api.get('/admin/system-health');
    return response.data;
  },

  getEscrowMetrics: async () => {
    const response = await api.get('/admin/escrow-metrics');
    return response.data;
  },

  getAuditLogs: async () => {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  },

  getSecurityLogs: async () => {
    const response = await api.get('/admin/security-logs');
    return response.data;
  },

  getProductsList: async (params) => {
    const response = await api.get('/products', { params });
    return response.data;
  }
};
