import api from './api';

export const messageAPI = {
  send: async (data) => {
    const response = await api.post('/messages', data);
    return response.data;
  },

  getOrderMessages: async (orderId) => {
    const response = await api.get(`/messages/order/${orderId}`);
    return response.data;
  },

  markAsRead: async (messageId) => {
    const response = await api.patch(`/messages/${messageId}/read`);
    return response.data;
  },
};
