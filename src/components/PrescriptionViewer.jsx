import { motion } from 'framer-motion';
import { FileText, Pill, Clock, Calendar } from 'lucide-react';

const PrescriptionViewer = ({ prescription, isLoading }) => {
  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
        Chargement de l'ordonnance...
      </div>
    );
  }

  if (!prescription) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
        <FileText size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
        <p>Aucune ordonnance associée</p>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const typeLabels = { unique: 'Ordonnance unique', periodique: 'Ordonnance périodique' };

  return (
    <div style={{ background: '#f8fafc', borderRadius: 16, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FileText size={22} color="#2563eb" />
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Ordonnance médicale</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>{typeLabels[prescription.type] || prescription.type}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, background: 'white', borderRadius: 10 }}>
          <Calendar size={16} color="#64748b" />
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Hôpital</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{prescription.nom_hopital}</div>
          </div>
        </div>
        {prescription.date_expiration && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, background: 'white', borderRadius: 10 }}>
            <Clock size={16} color="#64748b" />
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Expire le</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{formatDate(prescription.date_expiration)}</div>
            </div>
          </div>
        )}
      </div>

      {prescription.items && prescription.items.length > 0 && (
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>Médicaments prescrits</div>
          {prescription.items.map((item, i) => (
            <motion.div
              key={item.id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'white', borderRadius: 12, marginBottom: 8 }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Pill size={18} color="#16a34a" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{item.nom_produit}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{item.posologie}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                {item.prix_unitaire?.toFixed(2) || '0.00'} FCFA
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {prescription.note && (
        <div style={{ marginTop: 16, padding: 12, background: 'white', borderRadius: 10, fontSize: 13, color: '#475569' }}>
          <strong>Note:</strong> {prescription.note}
        </div>
      )}
    </div>
  );
};

export default PrescriptionViewer;
