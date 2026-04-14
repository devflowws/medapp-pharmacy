import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Clock, Lock, Save } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import api from '../services/api';

const styles = `
  .profile-container { padding: 32px 40px; max-width: 800px; margin: 0 auto; }
  .page-title { font-size: 28px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
  .page-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }
  .card { background: white; border-radius: 16px; border: 1px solid #e8edf3; overflow: hidden; margin-bottom: 24px; }
  .card-header { padding: 16px 20px; border-bottom: 1px solid #e8edf3; font-size: 16px; font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; }
  .card-body { padding: 24px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .info-item { display: flex; align-items: center; gap: 12px; padding: 14px; background: #f8fafc; border-radius: 12px; }
  .info-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
  .info-label { font-size: 11px; color: #94a3b8; }
  .info-value { font-size: 14px; font-weight: 600; color: #1e293b; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media (max-width: 768px) { .profile-container { padding: 20px; } .info-grid, .form-grid { grid-template-columns: 1fr; } }
`;

const PharmacyProfile = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [pharmacy, setPharmacy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [formData, setFormData] = useState({ nom: '', adresse: '', telephone: '', email: '', horaires: '' });
  const [passwordData, setPasswordData] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/pharmacies/${user.id}`);
        const data = res.data.data;
        setPharmacy(data);
        setFormData({
          nom: data.nom || '',
          adresse: data.adresse || '',
          telephone: data.telephone || '',
          email: data.email || '',
          horaires: data.horaires || '',
        });
      } catch (err) {
        toast.error('Erreur de chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/pharmacies/${user.id}`, formData);
      setPharmacy(res.data.data);
      setEditing(false);
      toast.success('Profil mis à jour');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    if (passwordData.new_password.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    try {
      await api.post(`/pharmacies/${user.id}/change-password`, {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      });
      setShowPasswordModal(false);
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
      toast.success('Mot de passe modifié');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 64, color: '#64748b' }}>Chargement...</div>;
  }

  return (
    <>
      <style>{styles}</style>
      <div className="profile-container">
        <h1 className="page-title">Profil de la pharmacie</h1>
        <p className="page-subtitle">Gérez les informations de votre pharmacie</p>

        {/* Info Card */}
        <div className="card">
          <div className="card-header">
            <User size={18} color="#16a34a" /> Informations
          </div>
          <div className="card-body">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-icon" style={{ background: '#dcfce7' }}><User size={18} color="#16a34a" /></div>
                <div><div className="info-label">Nom</div><div className="info-value">{pharmacy?.nom}</div></div>
              </div>
              <div className="info-item">
                <div className="info-icon" style={{ background: '#dbeafe' }}><Mail size={18} color="#2563eb" /></div>
                <div><div className="info-label">Email</div><div className="info-value">{pharmacy?.email}</div></div>
              </div>
              <div className="info-item">
                <div className="info-icon" style={{ background: '#fef3c7' }}><Phone size={18} color="#d97706" /></div>
                <div><div className="info-label">Téléphone</div><div className="info-value">{pharmacy?.telephone}</div></div>
              </div>
              <div className="info-item">
                <div className="info-icon" style={{ background: '#ede9fe' }}><MapPin size={18} color="#7c3aed" /></div>
                <div><div className="info-label">Adresse</div><div className="info-value">{pharmacy?.adresse}</div></div>
              </div>
              {pharmacy?.horaires && (
                <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                  <div className="info-icon" style={{ background: '#f1f5f9' }}><Clock size={18} color="#64748b" /></div>
                  <div><div className="info-label">Horaires</div><div className="info-value">{pharmacy.horaires}</div></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card">
          <div className="card-header">
            <User size={18} color="#16a34a" /> Modifier le profil
          </div>
          <div className="card-body">
            <div className="form-grid">
              <Input label="Nom" icon={User} value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} />
              <Input label="Email" icon={Mail} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              <Input label="Téléphone" icon={Phone} value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} />
              <Input label="Adresse" icon={MapPin} value={formData.adresse} onChange={(e) => setFormData({ ...formData, adresse: e.target.value })} />
              <Input label="Horaires" icon={Clock} value={formData.horaires} onChange={(e) => setFormData({ ...formData, horaires: e.target.value })} style={{ gridColumn: '1 / -1' }} />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <Button onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
                <Save size={16} /> {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
              <Button variant="outline" onClick={() => setShowPasswordModal(true)}>
                <Lock size={16} /> Changer le mot de passe
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Changer le mot de passe" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Mot de passe actuel" icon={Lock} type="password" value={passwordData.current_password} onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })} />
          <Input label="Nouveau mot de passe" icon={Lock} type="password" value={passwordData.new_password} onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })} />
          <Input label="Confirmer le mot de passe" icon={Lock} type="password" value={passwordData.confirm_password} onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })} />
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <Button variant="secondary" onClick={() => setShowPasswordModal(false)} style={{ flex: 1 }}>Annuler</Button>
          <Button onClick={handleChangePassword} style={{ flex: 1 }}>Confirmer</Button>
        </div>
      </Modal>
    </>
  );
};

export default PharmacyProfile;
