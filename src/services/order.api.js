import api from './api';

export const orderAPI = {
  getPharmacyOrders: async (pharmacyId, status) => {
    const params = status ? { status } : {};
    const response = await api.get(`/orders/pharmacy/${pharmacyId}`, { params });
    return response.data;
  },

  updateOrderStatus: async (orderId, status, message) => {
    const response = await api.put(`/orders/${orderId}/status`, { statut: status, message_pharmacie: message });
    return response.data;
  },

  getOrderById: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },
};
