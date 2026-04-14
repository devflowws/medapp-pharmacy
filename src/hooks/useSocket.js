import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (onNewMessage, onOrderUpdate) => {
  const socketRef = useRef(null);

  const connect = useCallback((pharmacyId) => {
    if (socketRef.current?.connected) return;

    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
      if (pharmacyId) {
        socketRef.current.emit('join', `pharmacy_${pharmacyId}`);
      }
    });

    socketRef.current.on('newMessage', (data) => {
      onNewMessage?.(data);
    });

    socketRef.current.on('orderUpdated', (data) => {
      onOrderUpdate?.(data);
    });

    socketRef.current.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  }, [onNewMessage, onOrderUpdate]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  const sendMessage = useCallback((roomId, message) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('message', { roomId, ...message });
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { connect, disconnect, sendMessage, socket: socketRef.current };
};
