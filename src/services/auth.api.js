import api from './api';

export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/pharmacy/login', credentials);
    return response.data;
  },

  register: async (data) => {
    const response = await api.post('/auth/pharmacy/register', data);
    return response.data;
  },

  verify: async (email, code) => {
    const response = await api.post('/auth/pharmacy/verify', { email, code });
    return response.data;
  },

  resendCode: async (email) => {
    const response = await api.post('/auth/pharmacy/resend-code', { email });
    return response.data;
  },

  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },
};
