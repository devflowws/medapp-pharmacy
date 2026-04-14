import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const Button = ({ variant = 'primary', size = 'md', disabled, loading, onClick, children, style, className, type = 'button' }) => {
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
    border: 'none',
    opacity: disabled || loading ? 0.6 : 1,
    fontFamily: 'inherit',
    ...style,
  };

  const variants = {
    primary: { background: 'linear-gradient(135deg, #16a34a, #15803d)', color: 'white' },
    secondary: { background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' },
    danger: { background: '#dc2626', color: 'white' },
    ghost: { background: 'transparent', color: '#64748b' },
    outline: { background: 'transparent', color: '#16a34a', border: '1px solid #16a34a' },
  };

  const sizes = {
    sm: { padding: '6px 12px', fontSize: 12 },
    md: { padding: '10px 20px', fontSize: 14 },
    lg: { padding: '14px 28px', fontSize: 16 },
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      style={{ ...baseStyle, ...variants[variant], ...sizes[size] }}
      className={className}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </motion.button>
  );
};

export const Badge = ({ variant = 'default', children, style }) => {
  const variants = {
    default: { background: '#f1f5f9', color: '#475569' },
    primary: { background: '#dbeafe', color: '#1d4ed8' },
    success: { background: '#dcfce7', color: '#16a34a' },
    warning: { background: '#fef3c7', color: '#d97706' },
    danger: { background: '#fee2e2', color: '#dc2626' },
    info: { background: '#e0e7ff', color: '#4338ca' },
    pending: { background: '#fef3c7', color: '#d97706' },
    accepted: { background: '#dbeafe', color: '#2563eb' },
    delivered: { background: '#dcfce7', color: '#16a34a' },
    refused: { background: '#fee2e2', color: '#dc2626' },
    unavailable: { background: '#f1f5f9', color: '#64748b' },
  };

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 600,
      ...variants[variant],
      ...style,
    }}>
      {children}
    </span>
  );
};

export const Spinner = ({ size = 'md', color = '#2563eb' }) => {
  const sizes = { xs: 16, sm: 20, md: 32, lg: 48, xl: 64 };
  const s = sizes[size] || 32;

  return (
    <div style={{
      width: s,
      height: s,
      border: `${s / 8}px solid #e2e8f0`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  );
};

export const StatusTag = ({ status }) => {
  const statusMap = {
    en_attente: { label: 'En attente', variant: 'pending' },
    accepte: { label: 'Acceptée', variant: 'accepted' },
    livre: { label: 'Livrée', variant: 'delivered' },
    refuse: { label: 'Refusée', variant: 'refused' },
    indisponible: { label: 'Indisponible', variant: 'unavailable' },
  };

  const { label, variant } = statusMap[status] || { label: status, variant: 'default' };
  return <Badge variant={variant}>{label}</Badge>;
};
