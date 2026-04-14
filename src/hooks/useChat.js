import { useState, useCallback } from 'react';
import { messageAPI } from '../services/message.api';

export const useChat = (orderId, pharmacyId, pharmacyName) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await messageAPI.getOrderMessages(orderId);
      setMessages(response.data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  const sendMessage = useCallback(async (content) => {
    try {
      const response = await messageAPI.send({
        order_id: orderId,
        sender_type: 'pharmacy',
        sender_id: pharmacyId,
        content,
        sender_name: pharmacyName,
      });
      setMessages((prev) => [...prev, response.data]);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [orderId, pharmacyId, pharmacyName]);

  const markAsRead = useCallback(async (messageId) => {
    try {
      await messageAPI.markAsRead(messageId);
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, is_read: true } : m))
      );
    } catch {
      // Silently fail
    }
  }, []);

  const addMessage = useCallback((message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  return {
    messages,
    isLoading,
    error,
    fetchMessages,
    sendMessage,
    markAsRead,
    addMessage,
  };
};
