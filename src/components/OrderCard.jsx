import { motion } from 'framer-motion';
import { Eye, Clock, CheckCircle, XCircle, Package } from 'lucide-react';
import { StatusTag } from './ui/Button';

const OrderCard = ({ order, onView, onAccept, onRefuse, showActions = false }) => {
  const statusIcons = {
    en_attente: { icon: Clock, color: '#d97706', bg: '#fef3c7' },
    accepte: { icon: CheckCircle, color: '#2563eb', bg: '#dbeafe' },
    livre: { icon: Package, color: '#16a34a', bg: '#dcfce7' },
    refuse: { icon: XCircle, color: '#dc2626', bg: '#fee2e2' },
    indisponible: { icon: XCircle, color: '#64748b', bg: '#f1f5f9' },
  };

  const { icon: Icon, color, bg } = statusIcons[order.statut] || statusIcons.en_attente;

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      style={{
        background: 'white', borderRadius: 16, border: '1px solid #e8edf3',
        padding: 20, marginBottom: 12, cursor: 'pointer',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.2s',
      }}
      onClick={() => onView?.(order)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={22} color={color} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>
              Commande #{order.id?.slice(0, 8)}
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
              {formatDate(order.created_at)}
            </div>
          </div>
        </div>
        <StatusTag status={order.statut} />
      </div>

      {order.requiert_ordonnance && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: '#fef3c7', borderRadius: 20, fontSize: 11, fontWeight: 600, color: '#d97706' }}>
          📋 Ordonnance requise
        </div>
      )}

      {order.message_pharmacie && (
        <div style={{ marginTop: 8, padding: 8, background: '#f8fafc', borderRadius: 8, fontSize: 12, color: '#475569' }}>
          {order.message_pharmacie}
        </div>
      )}

      {showActions && order.statut === 'en_attente' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9' }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onAccept?.(order)}
            style={{ flex: 1, padding: '8px 16px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
          >
            Accepter
          </button>
          <button
            onClick={() => onRefuse?.(order)}
            style={{ flex: 1, padding: '8px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
          >
            Refuser
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default OrderCard;
