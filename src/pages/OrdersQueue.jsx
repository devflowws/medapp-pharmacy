import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, RotateCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../components/ui/Toast';
import OrderCard from '../components/OrderCard';

const styles = `
  .orders-container { padding: 32px 40px; max-width: 1000px; margin: 0 auto; }
  .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
  .page-title { font-size: 28px; font-weight: 700; color: #1e293b; }
  .page-subtitle { font-size: 14px; color: #64748b; margin-top: 4px; }
  .refresh-btn { display: flex; align-items: center; gap: 8px; padding: 10px 20px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 14px; font-weight: 600; color: #475569; cursor: pointer; }
  .refresh-btn:hover { background: #e2e8f0; }
  .empty-state { text-align: center; padding: 64px 24px; background: white; border-radius: 16px; border: 1px solid #e8edf3; }
  .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px; }
  .spinner { width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: #16a34a; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 12px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 768px) { .orders-container { padding: 20px; } }
`;

const OrdersQueue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, fetchPharmacyOrders, acceptOrder, refuseOrder, isLoading } = useOrders();
  const toast = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrders = async () => {
    setIsRefreshing(true);
    await fetchPharmacyOrders(user.id, 'en_attente');
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [user.id]);

  const handleAccept = async (order) => {
    const result = await acceptOrder(order.id);
    if (result.success) {
      toast.success('Commande acceptée');
      fetchOrders();
    } else {
      toast.error(result.error);
    }
  };

  const handleRefuse = async (order) => {
    const result = await refuseOrder(order.id, 'Produit indisponible');
    if (result.success) {
      toast.warning('Commande refusée');
      fetchOrders();
    } else {
      toast.error(result.error);
    }
  };

  const handleView = (order) => {
    navigate(`/orders/${order.id}`);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="orders-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Commandes en attente</h1>
            <p className="page-subtitle">{orders.length} commande{orders.length !== 1 ? 's' : ''} à traiter</p>
          </div>
          <button onClick={fetchOrders} className="refresh-btn" disabled={isRefreshing}>
            <RotateCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
            Actualiser
          </button>
        </div>

        {isLoading && orders.length === 0 ? (
          <div className="loading-state">
            <div className="spinner" />
            <p style={{ color: '#64748b' }}>Chargement des commandes...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={56} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Aucune commande en attente</p>
            <p style={{ fontSize: 14, color: '#94a3b8' }}>Les nouvelles commandes apparaîtront ici automatiquement</p>
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard key={order.id} order={order} onView={handleView} onAccept={handleAccept} onRefuse={handleRefuse} showActions />
          ))
        )}
      </div>
    </>
  );
};

export default OrdersQueue;
