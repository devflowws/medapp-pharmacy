import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Mail, Shield, ArrowLeft, RotateCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

const styles = `
  .verify-container { min-height: 100vh; display: flex; }
  .verify-left {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 40px; background: linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%);
    color: white; position: relative; overflow: hidden;
  }
  .verify-left::before {
    content: ''; position: absolute; inset: 0;
    background: repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(255,255,255,0.02) 20px, rgba(255,255,255,0.02) 40px);
  }
  .verify-right { flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px; background: white; }
  .verify-form { width: 100%; max-width: 400px; text-align: center; }
  .verify-title { font-size: 28px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
  .verify-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; line-height: 1.6; }
  .code-inputs { display: flex; gap: 12px; justify-content: center; margin: 32px 0; }
  .code-input {
    width: 52px; height: 60px; text-align: center; font-size: 24px; font-weight: 700;
    border: 2px solid #e2e8f0; border-radius: 14px; background: #f8fafc; color: #1e293b;
    outline: none; transition: all 0.2s; font-family: monospace;
  }
  .code-input:focus { border-color: #16a34a; background: white; box-shadow: 0 0 0 3px rgba(22,163,74,0.1); }
  .code-input.filled { border-color: #16a34a; background: #f0fdf4; }
  .code-input.error { border-color: #dc2626; background: #fef2f2; }
  .verify-btn {
    width: 100%; height: 48px; background: linear-gradient(135deg, #16a34a, #15803d);
    color: white; border: none; border-radius: 14px; font-size: 16px; font-weight: 600;
    cursor: pointer; transition: all 0.2s; font-family: inherit;
  }
  .verify-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(22,163,74,0.3); }
  .verify-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .error-msg { background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 16px; font-size: 13px; color: #dc2626; margin-bottom: 20px; }
  .resend-text { font-size: 14px; color: #64748b; margin-top: 20px; }
  .resend-btn {
    background: none; border: none; color: #16a34a; font-weight: 600; cursor: pointer;
    font-size: 14px; padding: 0; display: inline-flex; align-items: center; gap: 4px;
  }
  .resend-btn:hover { text-decoration: underline; }
  .resend-btn:disabled { color: #94a3b8; cursor: not-allowed; }
  .back-link { display: inline-flex; align-items: center; gap: 8px; color: #64748b; font-size: 14px; text-decoration: none; margin-bottom: 24px; }
  .back-link:hover { color: #1e293b; }
  @media (max-width: 768px) { .verify-left { display: none; } }
`;

const Verify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verify, resendCode, isLoading, unverifiedEmail } = useAuth();
  const toast = useToast();
  const email = location.state?.email || unverifiedEmail || '';
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setResendDisabled(false);
    }
  }, [resendTimer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      const newCode = pasted.split('');
      setCode(newCode);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = code.join('');

    if (fullCode.length !== 6) {
      setError('Veuillez entrer le code complet à 6 chiffres');
      return;
    }

    const result = await verify(email, fullCode);
    if (result.success) {
      toast.success('Compte vérifié avec succès !');
      navigate('/dashboard');
    } else {
      setError(result.error || 'Code incorrect');
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    setResendDisabled(true);
    setResendTimer(60);
    const result = await resendCode(email);
    if (result.success) {
      toast.success('Nouveau code envoyé par email');
    } else {
      toast.error('Erreur lors du renvoi');
      setResendDisabled(false);
      setResendTimer(0);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="verify-container">
        <div className="verify-left">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: 'rgba(255,255,255,0.15)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <Shield size={40} color="#86efac" />
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>Vérification</h1>
            <p style={{ fontSize: 16, opacity: 0.8, maxWidth: 300 }}>
              Un code de vérification à 6 chiffres a été envoyé à votre adresse email
            </p>
          </motion.div>
        </div>

        <div className="verify-right">
          <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} onSubmit={handleSubmit} className="verify-form">
            <Link to="/login" className="back-link">
              <ArrowLeft size={16} /> Retour à la connexion
            </Link>

            <div style={{ width: 64, height: 64, background: '#f0fdf4', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Mail size={28} color="#16a34a" />
            </div>

            <h2 className="verify-title">Vérifiez votre email</h2>
            <p className="verify-subtitle">
              Entrez le code à 6 chiffres envoyé à<br />
              <strong style={{ color: '#1e293b' }}>{email}</strong>
            </p>

            {error && <div className="error-msg">{error}</div>}

            <div className="code-inputs" onPaste={handlePaste}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`code-input ${digit ? 'filled' : ''} ${error ? 'error' : ''}`}
                />
              ))}
            </div>

            <button type="submit" disabled={isLoading || code.join('').length !== 6} className="verify-btn">
              {isLoading ? 'Vérification...' : 'Vérifier mon compte'}
            </button>

            <div className="resend-text">
              Vous n'avez pas reçu le code ?{' '}
              <button type="button" onClick={handleResend} disabled={resendDisabled} className="resend-btn">
                {resendDisabled ? (
                  <><RotateCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Renvoyer dans {resendTimer}s</>
                ) : (
                  'Renvoyer le code'
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </>
  );
};

export default Verify;
