import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2 } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../hooks/useAuth';

const ChatWindow = ({ orderId, onClose }) => {
  const { user } = useAuth();
  const { messages, isLoading, fetchMessages, sendMessage, addMessage } = useChat(
    orderId,
    user?.id,
    user?.nom
  );
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;
    setIsSending(true);
    const result = await sendMessage(newMessage.trim());
    if (result.success) {
      setNewMessage('');
    }
    setIsSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 400 }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Chargement...</div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Aucun message</div>
        ) : (
          messages.map((msg) => {
            const isPharmacy = msg.sender_type === 'pharmacy';
            return (
              <div key={msg.id} style={{ display: 'flex', justifyContent: isPharmacy ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '75%', padding: '10px 14px', borderRadius: 16,
                  background: isPharmacy ? '#16a34a' : '#f1f5f9',
                  color: isPharmacy ? 'white' : '#1e293b',
                  borderBottomRightRadius: isPharmacy ? 4 : 16,
                  borderBottomLeftRadius: isPharmacy ? 16 : 4,
                }}>
                  <div style={{ fontSize: 14 }}>{msg.content}</div>
                  <div style={{ fontSize: 10, marginTop: 4, opacity: 0.7, textAlign: 'right' }}>
                    {formatTime(msg.created_at)}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: 12, borderTop: '1px solid #e8edf3', display: 'flex', gap: 8 }}>
        <textarea
          ref={inputRef}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tapez un message..."
          style={{
            flex: 1, padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 12,
            fontSize: 14, resize: 'none', outline: 'none', fontFamily: 'inherit',
            minHeight: 44, maxHeight: 100,
          }}
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={!newMessage.trim() || isSending}
          style={{
            width: 44, height: 44, borderRadius: 12, border: 'none',
            background: newMessage.trim() ? '#16a34a' : '#e2e8f0',
            color: newMessage.trim() ? 'white' : '#94a3b8',
            cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
