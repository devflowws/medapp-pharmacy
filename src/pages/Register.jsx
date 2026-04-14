import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Lock, Mail, Phone, MapPin, User, Clock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

const styles = `
  .register-container { min-height: 100vh; display: flex; }
  .register-left {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 40px; background: linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%);
    color: white; position: relative; overflow: hidden;
  }
  .register-left::before {
    content: ''; position: absolute; inset: 0;
    background: repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,0.02) 20px, rgba(255,255,255,0.02) 40px);
  }
  .register-right { flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px; background: white; overflow-y: auto; max-height: 100vh; }
  .register-form { width: 100%; max-width: 480px; }
  .register-title { font-size: 28px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
  .register-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }
  .input-group { margin-bottom: 16px; }
  .input-label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px; }
  .input-wrapper { position: relative; }
  .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #94a3b8; }
  .register-input {
    width: 100%; height: 48px; padding: 0 16px 0 44px; background: #f8fafc;
    border: 1px solid #e2e8f0; border-radius: 14px; font-size: 14px; color: #1e293b;
    outline: none; transition: all 0.2s; font-family: inherit;
  }
  .register-input:focus { border-color: #16a34a; background: white; box-shadow: 0 0 0 3px rgba(22,163,74,0.1); }
  .register-btn {
    width: 100%; height: 48px; background: linear-gradient(135deg, #16a34a, #15803d);
    color: white; border: none; border-radius: 14px; font-size: 16px; font-weight: 600;
    cursor: pointer; transition: all 0.2s; font-family: inherit; margin-top: 8px;
  }
  .register-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(22,163,74,0.3); }
  .register-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .error-msg { background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 16px; font-size: 13px; color: #dc2626; margin-bottom: 20px; }
  .login-link { text-align: center; margin-top: 20px; font-size: 14px; color: #64748b; }
  .login-link a { color: #16a34a; font-weight: 600; text-decoration: none; }
  .login-link a:hover { text-decoration: underline; }
  .password-toggle {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer; color: #94a3b8; padding: 4px;
  }
  .password-toggle:hover { color: #64748b; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 768px) { .register-left { display: none; } .register-right { flex: 1; } .form-row { grid-template-columns: 1fr; } }
`;

const Register = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    nom: '', adresse: '', telephone: '', email: '', mot_de_passe: '', confirm_password: '', horaires: ''
  });
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.nom || !formData.adresse || !formData.telephone || !formData.email || !formData.mot_de_passe) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (formData.mot_de_passe.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (formData.mot_de_passe !== formData.confirm_password) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    const result = await register({
      nom: formData.nom,
      adresse: formData.adresse,
      telephone: formData.telephone,
      email: formData.email,
      mot_de_passe: formData.mot_de_passe,
      horaires: formData.horaires || undefined,
    });

    if (result.success) {
      toast.success('Compte créé avec succès ! Connexion automatique...');
      // L'API retourne directement le token - on est déjà connecté via le store
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="register-container">
        <div className="register-left">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: 'rgba(255,255,255,0.15)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <Activity size={40} color="#86efac" />
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>OrdoLive</h1>
            <p style={{ fontSize: 16, opacity: 0.8, maxWidth: 300 }}>
              Rejoignez notre plateforme et gérez vos ordonnances en toute simplicité
            </p>
            <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'left' }}>
              {[
                { icon: '✓', text: 'Inscription gratuite et indépendante' },
                { icon: '✓', text: 'Vérification sécurisée par email' },
                { icon: '✓', text: 'Gestion des commandes en temps réel' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
                  <span style={{ color: '#86efac', fontWeight: 700 }}>{item.icon}</span>
                  <span style={{ opacity: 0.9 }}>{item.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="register-right">
          <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} onSubmit={handleSubmit} className="register-form">
            <h2 className="register-title">Créer un compte</h2>
            <p className="register-subtitle">Inscrivez votre pharmacie sur OrdoLive</p>

            {error && <div className="error-msg">{error}</div>}

            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Nom de la pharmacie *</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" value={formData.nom} onChange={handleChange('nom')} placeholder="Pharmacie du Plateau" className="register-input" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Téléphone *</label>
                <div className="input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input type="tel" value={formData.telephone} onChange={handleChange('telephone')} placeholder="+225 07 00 00 00" className="register-input" />
                </div>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Adresse *</label>
              <div className="input-wrapper">
                <MapPin size={18} className="input-icon" />
                <input type="text" value={formData.adresse} onChange={handleChange('adresse')} placeholder="123 Avenue principale" className="register-input" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Email *</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input type="email" value={formData.email} onChange={handleChange('email')} placeholder="pharmacie@email.com" className="register-input" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Horaires d'ouverture</label>
              <div className="input-wrapper">
                <Clock size={18} className="input-icon" />
                <input type="text" value={formData.horaires} onChange={handleChange('horaires')} placeholder="Lun-Ven 8h-20h, Sam 9h-18h" className="register-input" />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Mot de passe *</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input type={showPassword ? 'text' : 'password'} value={formData.mot_de_passe} onChange={handleChange('mot_de_passe')} placeholder="••••••••" className="register-input" />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Confirmer *</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input type={showConfirmPassword ? 'text' : 'password'} value={formData.confirm_password} onChange={handleChange('confirm_password')} placeholder="••••••••" className="register-input" />
                  <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="register-btn">
              {isLoading ? 'Création en cours...' : "S'inscrire"}
            </button>

            <div className="login-link">
              Déjà un compte ? <Link to="/login">Se connecter</Link>
            </div>
          </motion.form>
        </div>
      </div>
    </>
  );
};

export default Register;
