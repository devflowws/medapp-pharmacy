import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { History, Filter, Search, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import OrderCard from '../components/OrderCard';
import { StatusTag } from '../components/ui/Button';

const styles = `
  .history-container { padding: 32px 40px; max-width: 1000px; margin: 0 auto; }
  .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
  .page-title { font-size: 28px; font-weight: 700; color: #1e293b; }
  .page-subtitle { font-size: 14px; color: #64748b; margin-top: 4px; }
  .filter-bar { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
  .search-input {
    flex: 1; min-width: 200px; height: 44px; padding: 0 16px 0 40px; background: #f8fafc;
    border: 1px solid #e2e8f0; border-radius: 12px; font-size: 14px; color: #1e293b; outline: none;
  }
  .search-input:focus { border-color: #16a34a; background: white; }
  .filter-select {
    height: 44px; padding: 0 12px; background: #f8fafc; border: 1px solid #e2e8f0;
    border-radius: 12px; font-size: 14px; color: #1e293b; outline: none; cursor: pointer; min-width: 150px;
  }
  .search-wrapper { position: relative; flex: 1; min-width: 200px; }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #94a3b8; }
  .empty-state { text-align: center; padding: 64px 24px; background: white; border-radius: 16px; border: 1px solid #e8edf3; }
  .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px; }
  .spinner { width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: #16a34a; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 12px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 768px) { .history-container { padding: 20px; } }
`;

const OrdersHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, fetchPharmacyOrders, isLoading } = useOrders();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPharmacyOrders(user.id);
  }, [user.id]);

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = !statusFilter || order.statut === statusFilter;
    const matchesSearch = !searchTerm || order.id?.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const handleView = (order) => navigate(`/orders/${order.id}`);

  const statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'accepte', label: 'Acceptées' },
    { value: 'livre', label: 'Livrées' },
    { value: 'refuse', label: 'Refusées' },
    { value: 'indisponible', label: 'Indisponibles' },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="history-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Historique des commandes</h1>
            <p className="page-subtitle">{filteredOrders.length} commande{filteredOrders.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        <div className="filter-bar">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Rechercher par ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                <X size={16} />
              </button>
            )}
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {isLoading && orders.length === 0 ? (
          <div className="loading-state">
            <div className="spinner" />
            <p style={{ color: '#64748b' }}>Chargement...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <History size={56} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Aucune commande trouvée</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} onView={handleView} />
          ))
        )}
      </div>
    </>
  );
};

export default OrdersHistory;
