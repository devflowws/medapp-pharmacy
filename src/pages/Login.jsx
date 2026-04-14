import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Lock, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

const styles = `
  .login-container { min-height: 100vh; display: flex; }
  .login-left {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 40px; background: linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%);
    color: white; position: relative; overflow: hidden;
  }
  .login-left::before {
    content: ''; position: absolute; inset: 0;
    background: repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,0.02) 20px, rgba(255,255,255,0.02) 40px);
  }
  .login-right { flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px; background: white; }
  .login-form { width: 100%; max-width: 400px; }
  .login-title { font-size: 28px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
  .login-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }
  .input-group { margin-bottom: 20px; }
  .input-label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px; }
  .input-wrapper { position: relative; }
  .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #94a3b8; }
  .login-input {
    width: 100%; height: 48px; padding: 0 16px 0 44px; background: #f8fafc;
    border: 1px solid #e2e8f0; border-radius: 14px; font-size: 14px; color: #1e293b;
    outline: none; transition: all 0.2s; font-family: inherit;
  }
  .login-input:focus { border-color: #16a34a; background: white; box-shadow: 0 0 0 3px rgba(22,163,74,0.1); }
  .login-btn {
    width: 100%; height: 48px; background: linear-gradient(135deg, #16a34a, #15803d);
    color: white; border: none; border-radius: 14px; font-size: 16px; font-weight: 600;
    cursor: pointer; transition: all 0.2s; font-family: inherit;
  }
  .login-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(22,163,74,0.3); }
  .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .error-msg { background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 16px; font-size: 13px; color: #dc2626; margin-bottom: 20px; }
  .register-link { text-align: center; margin-top: 24px; font-size: 14px; color: #64748b; }
  .register-link a { color: #16a34a; font-weight: 600; text-decoration: none; }
  .register-link a:hover { text-decoration: underline; }
  @media (max-width: 768px) { .login-left { display: none; } .login-right { flex: 1; } }
`;

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    const result = await login({ email, mot_de_passe: password });
    if (result.success) {
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } else if (result.error === 'not_verified') {
      // Redirect to verification page
      navigate('/verify', { state: { email: result.email } });
    } else {
      setError(result.error || 'Identifiants incorrects');
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="login-container">
        <div className="login-left">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: 'rgba(255,255,255,0.15)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <Activity size={40} color="#86efac" />
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>OrdoLive</h1>
            <p style={{ fontSize: 16, opacity: 0.8, maxWidth: 300 }}>
              Espace pharmacie - Gérez vos commandes d'ordonnances en toute simplicité
            </p>
          </motion.div>
        </div>

        <div className="login-right">
          <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} onSubmit={handleSubmit} className="login-form">
            <h2 className="login-title">Connexion</h2>
            <p className="login-subtitle">Accédez à votre espace pharmacie</p>

            {error && <div className="error-msg">{error}</div>}

            <div className="input-group">
              <label className="input-label">Adresse email</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pharmacie@email.com" className="login-input" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Mot de passe</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="login-input" onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)} />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="login-btn">
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </button>

            <div className="register-link">
              Pas encore de compte ? <Link to="/register">S'inscrire</Link>
            </div>
          </motion.form>
        </div>
      </div>
    </>
  );
};

export default Login;
