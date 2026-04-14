import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageSquare, FileText, CheckCircle, XCircle, Package } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../components/ui/Toast';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { StatusTag } from '../components/ui/Button';
import OrderCard from '../components/OrderCard';
import ChatWindow from '../components/ChatWindow';
import PrescriptionViewer from '../components/PrescriptionViewer';

const styles = `
  .order-detail-container { padding: 32px 40px; max-width: 1200px; margin: 0 auto; }
  .page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
  .back-btn { width: 44px; height: 44px; border-radius: 14px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #64748b; }
  .back-btn:hover { background: #f1f5f9; }
  .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .card { background: white; border-radius: 16px; border: 1px solid #e8edf3; overflow: hidden; }
  .card-header { padding: 16px 20px; border-bottom: 1px solid #e8edf3; font-size: 16px; font-weight: 700; color: #1e293b; }
  .card-body { padding: 20px; }
  .action-buttons { display: flex; gap: 12px; margin-top: 16px; }
  .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; }
  .spinner { width: 48px; height: 48px; border: 3px solid #e2e8f0; border-top-color: #16a34a; border-radius: 50%; animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 768px) { .order-detail-container { padding: 20px; } .detail-grid { grid-template-columns: 1fr; } }
`;

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedOrder, fetchOrderById, fetchOrderPrescription, updateOrderStatus, isLoading } = useOrders();
  const toast = useToast();
  const [showChat, setShowChat] = useState(false);
  const [prescription, setPrescription] = useState(null);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [refuseMessage, setRefuseMessage] = useState('');

  useEffect(() => {
    if (id) fetchOrderById(id);
  }, [id]);

  useEffect(() => {
    if (selectedOrder?.ordonnance_id) {
      setPrescriptionLoading(true);
      fetchOrderPrescription(selectedOrder.ordonnance_id).then((res) => {
        if (res.success) setPrescription(res.data);
        setPrescriptionLoading(false);
      });
    }
  }, [selectedOrder?.ordonnance_id]);

  const handleAccept = async () => {
    const result = await updateOrderStatus(id, 'accepte', null);
    if (result.success) {
      toast.success('Commande acceptée');
      fetchOrderById(id);
    }
  };

  const handleRefuse = async () => {
    const result = await updateOrderStatus(id, 'refuse', refuseMessage);
    if (result.success) {
      toast.warning('Commande refusée');
      setShowRefuseModal(false);
      fetchOrderById(id);
    }
  };

  const handleDeliver = async () => {
    const result = await updateOrderStatus(id, 'livre', null);
    if (result.success) {
      toast.success('Commande marquée comme livrée');
      fetchOrderById(id);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading && !selectedOrder) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p style={{ color: '#64748b', marginTop: 16 }}>Chargement...</p>
      </div>
    );
  }

  if (!selectedOrder) {
    return (
      <div className="loading-container">
        <p style={{ color: '#64748b' }}>Commande non trouvée</p>
        <Button onClick={() => navigate('/orders')} style={{ marginTop: 16 }}>Retour</Button>
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="order-detail-container">
        <div className="page-header">
          <button onClick={() => navigate(-1)} className="back-btn"><ArrowLeft size={20} /></button>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Commande #{selectedOrder.id?.slice(0, 8)}</h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>{formatDate(selectedOrder.created_at)}</p>
          </div>
          <div style={{ marginLeft: 'auto' }}><StatusTag status={selectedOrder.statut} /></div>
        </div>

        <div className="detail-grid">
          <div className="space-y-6">
            {/* Order Info */}
            <div className="card">
              <div className="card-header">Détails de la commande</div>
              <div className="card-body">
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8fafc', borderRadius: 8 }}>
                    <span style={{ color: '#64748b', fontSize: 13 }}>Ordonnance</span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{selectedOrder.requiert_ordonnance ? 'Oui' : 'Non'}</span>
                  </div>
                  {selectedOrder.message_pharmacie && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8fafc', borderRadius: 8 }}>
                      <span style={{ color: '#64748b', fontSize: 13 }}>Message</span>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{selectedOrder.message_pharmacie}</span>
                    </div>
                  )}
                  {selectedOrder.montant_total && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#dcfce7', borderRadius: 8 }}>
                      <span style={{ color: '#16a34a', fontSize: 13 }}>Montant total</span>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#16a34a' }}>{Number(selectedOrder.montant_total).toFixed(2)} FCFA</span>
                    </div>
                  )}
                </div>

                {selectedOrder.statut === 'en_attente' && (
                  <div className="action-buttons">
                    <Button onClick={handleAccept} style={{ flex: 1 }}>
                      <CheckCircle size={16} /> Accepter
                    </Button>
                    <Button variant="secondary" onClick={() => setShowRefuseModal(true)} style={{ flex: 1 }}>
                      <XCircle size={16} /> Refuser
                    </Button>
                  </div>
                )}
                {selectedOrder.statut === 'accepte' && (
                  <div className="action-buttons">
                    <Button onClick={handleDeliver} style={{ flex: 1 }}>
                      <Package size={16} /> Marquer comme livrée
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Prescription */}
            {selectedOrder.requiert_ordonnance && (
              <div className="card">
                <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={18} color="#2563eb" /> Ordonnance
                </div>
                <div className="card-body">
                  <PrescriptionViewer prescription={prescription} isLoading={prescriptionLoading} />
                </div>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquare size={18} color="#64748b" /> Chat avec le patient
              </span>
            </div>
            <ChatWindow orderId={id} />
          </div>
        </div>
      </div>

      {/* Refuse Modal */}
      <Modal isOpen={showRefuseModal} onClose={() => setShowRefuseModal(false)} title="Refuser la commande" size="sm">
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 16 }}>
          Veuillez indiquer la raison du refus :
        </p>
        <textarea
          value={refuseMessage}
          onChange={(e) => setRefuseMessage(e.target.value)}
          placeholder="Ex: Produit indisponible, délai trop long..."
          style={{ width: '100%', minHeight: 100, padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 14, resize: 'vertical', fontFamily: 'inherit', outline: 'none' }}
        />
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <Button variant="secondary" onClick={() => setShowRefuseModal(false)} style={{ flex: 1 }}>Annuler</Button>
          <Button variant="danger" onClick={handleRefuse} disabled={!refuseMessage.trim()} style={{ flex: 1 }}>Refuser</Button>
        </div>
      </Modal>
    </>
  );
};

export default OrderDetail;
