import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ShoppingCart, CheckCircle, Package, XCircle, TrendingUp, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../components/ui/Toast';
import api from '../services/api';
import OrderCard from '../components/OrderCard';

const styles = `
  .dashboard-container { padding: 32px 40px; max-width: 1400px; margin: 0 auto; }
  .page-header { margin-bottom: 32px; }
  .page-title { font-size: 28px; font-weight: 700; color: #1e293b; }
  .page-subtitle { font-size: 14px; color: #64748b; margin-top: 4px; }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 32px; }
  .stat-card {
    background: white; border-radius: 16px; padding: 20px; border: 1px solid #e8edf3;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .stat-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .stat-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
  .stat-value { font-size: 28px; font-weight: 700; color: #1e293b; }
  .stat-label { font-size: 13px; color: #64748b; margin-top: 4px; }
  .section-title { font-size: 18px; font-weight: 700; color: #1e293b; margin-bottom: 16px; }
  .empty-state { text-align: center; padding: 48px; background: white; border-radius: 16px; border: 1px solid #e8edf3; }
  .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px; }
  .spinner { width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: #16a34a; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 12px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 768px) { .dashboard-container { padding: 20px; } .stats-grid { grid-template-columns: repeat(2, 1fr); } }
`;

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, fetchPharmacyOrders, acceptOrder, refuseOrder } = useOrders();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch dashboard stats
        const dashRes = await api.get(`/pharmacies/${user.id}/dashboard`);
        setStats(dashRes.data.data);

        // Fetch pending orders
        await fetchPharmacyOrders(user.id, 'en_attente');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  const handleAccept = async (order) => {
    const result = await acceptOrder(order.id);
    if (result.success) {
      toast.success('Commande acceptée');
      fetchPharmacyOrders(user.id, 'en_attente');
    }
  };

  const handleRefuse = async (order) => {
    const result = await refuseOrder(order.id, 'Produit indisponible');
    if (result.success) {
      toast.warning('Commande refusée');
      fetchPharmacyOrders(user.id, 'en_attente');
    }
  };

  const handleView = (order) => {
    navigate(`/orders/${order.id}`);
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p style={{ color: '#64748b' }}>Chargement...</p>
      </div>
    );
  }

  const statCards = [
    { label: 'En attente', value: stats?.stats?.pending || 0, icon: ShoppingCart, color: '#d97706', bg: '#fef3c7' },
    { label: 'Acceptées', value: stats?.stats?.accepted || 0, icon: CheckCircle, color: '#2563eb', bg: '#dbeafe' },
    { label: 'Livrées', value: stats?.stats?.delivered || 0, icon: Package, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Refusées', value: stats?.stats?.refused || 0, icon: XCircle, color: '#dc2626', bg: '#fee2e2' },
    { label: "Aujourd'hui", value: stats?.stats?.today || 0, icon: Calendar, color: '#7c3aed', bg: '#ede9fe' },
    { label: 'Revenus', value: `${(stats?.stats?.revenue || 0).toFixed(0)} FCFA`, icon: TrendingUp, color: '#16a34a', bg: '#dcfce7' },
  ];

  const recentOrders = stats?.recentOrders || [];

  return (
    <>
      <style>{styles}</style>
      <div className="dashboard-container">
        <div className="page-header">
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">Bienvenue, {user?.nom} ! Voici un aperçu de votre activité.</p>
        </div>

        <div className="stats-grid">
          {statCards.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ background: stat.bg }}>
                  <stat.icon size={22} color={stat.color} />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="section-title">Commandes en attente</div>
        {orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={48} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: '#64748b' }}>Aucune commande en attente</p>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Les nouvelles commandes apparaîtront ici</p>
          </div>
        ) : (
          orders.slice(0, 5).map((order) => (
            <OrderCard key={order.id} order={order} onView={handleView} onAccept={handleAccept} onRefuse={handleRefuse} showActions />
          ))
        )}

        {recentOrders.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 32 }}>Activité récente</div>
            {recentOrders.slice(0, 5).map((order) => (
              <OrderCard key={order.id} order={order} onView={handleView} />
            ))}
          </>
        )}
      </div>
    </>
  );
};

export default Dashboard;
