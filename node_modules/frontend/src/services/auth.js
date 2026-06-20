import api from './api';

export const authService = {
  getNonce: async (walletAddress) => {
    const response = await api.get('/auth/nonce', {
      params: { walletAddress },
    });
    return response.data;
  },

  login: async (walletAddress, signature) => {
    const response = await api.post('/auth/login', {
      walletAddress,
      signature,
    });
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },
};
