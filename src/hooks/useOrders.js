import { useCallback } from 'react';
import { useOrderStore } from '../store/ordersStore';
import { orderAPI } from '../services/order.api';

export const useOrders = () => {
  const {
    orders,
    selectedOrder,
    isLoading,
    error,
    stats,
    fetchPharmacyOrders,
    fetchOrderById,
    updateOrderStatus,
    fetchOrderPrescription,
    setStats,
    clearError,
    clearSelectedOrder,
  } = useOrderStore();

  const acceptOrder = useCallback(async (orderId) => {
    return updateOrderStatus(orderId, 'accepte', null);
  }, [updateOrderStatus]);

  const refuseOrder = useCallback(async (orderId, message) => {
    return updateOrderStatus(orderId, 'refuse', message);
  }, [updateOrderStatus]);

  const markUnavailable = useCallback(async (orderId, message) => {
    return updateOrderStatus(orderId, 'indisponible', message);
  }, [updateOrderStatus]);

  const markDelivered = useCallback(async (orderId) => {
    return updateOrderStatus(orderId, 'livre', null);
  }, [updateOrderStatus]);

  return {
    orders,
    selectedOrder,
    isLoading,
    error,
    stats,
    fetchPharmacyOrders,
    fetchOrderById,
    updateOrderStatus,
    fetchOrderPrescription,
    setStats,
    acceptOrder,
    refuseOrder,
    markUnavailable,
    markDelivered,
    clearError,
    clearSelectedOrder,
  };
};
