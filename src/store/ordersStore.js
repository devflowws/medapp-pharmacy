import { create } from 'zustand';
import { orderAPI } from '../services/order.api';
import { prescriptionAPI } from '../services/prescription.api';

export const useOrderStore = create((set, get) => ({
  orders: [],
  selectedOrder: null,
  isLoading: false,
  error: null,
  stats: null,

  fetchPharmacyOrders: async (pharmacyId, status) => {
    set({ isLoading: true, error: null });
    try {
      const response = await orderAPI.getPharmacyOrders(pharmacyId, status);
      set({
        orders: response.data || [],
        isLoading: false,
        error: null,
      });
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  fetchOrderById: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await orderAPI.getOrderById(orderId);
      set({
        selectedOrder: response.data,
        isLoading: false,
        error: null,
      });
      return { success: true, data: response.data };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  updateOrderStatus: async (orderId, status, message) => {
    set({ isLoading: true, error: null });
    try {
      const response = await orderAPI.updateOrderStatus(orderId, status, message);
      const { orders } = get();
      set({
        orders: orders.map((o) => (o.id === orderId ? response.data : o)),
        selectedOrder: response.data,
        isLoading: false,
        error: null,
      });
      return { success: true, data: response.data };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  fetchOrderPrescription: async (prescriptionId) => {
    try {
      const response = await prescriptionAPI.getById(prescriptionId);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  setStats: (stats) => set({ stats }),
  clearError: () => set({ error: null }),
  clearSelectedOrder: () => set({ selectedOrder: null }),
}));
