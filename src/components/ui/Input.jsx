import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

export const Input = forwardRef(({ label, error, icon: Icon, helperText, required, style, ...props }, ref) => {
  return (
    <div style={{ marginBottom: 16, ...style }}>
      {label && (
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
          {label}
          {required && <span style={{ color: '#dc2626', marginLeft: 4 }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
            <Icon size={18} />
          </div>
        )}
        <input
          ref={ref}
          style={{
            width: '100%',
            height: 44,
            padding: Icon ? '0 16px 0 40px' : '0 16px',
            background: '#f8fafc',
            border: `1px solid ${error ? '#dc2626' : '#e2e8f0'}`,
            borderRadius: 12,
            fontSize: 14,
            color: '#1e293b',
            outline: 'none',
            transition: 'all 0.2s',
            fontFamily: 'inherit',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = error ? '#dc2626' : '#16a34a';
            e.target.style.background = 'white';
            e.target.style.boxShadow = `0 0 0 3px ${error ? 'rgba(220,38,38,0.1)' : 'rgba(22,163,74,0.1)'}`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#dc2626' : '#e2e8f0';
            e.target.style.background = '#f8fafc';
            e.target.style.boxShadow = 'none';
          }}
          {...props}
        />
      </div>
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 12, color: '#dc2626' }}>
          <AlertCircle size={14} />
          {error}
        </div>
      )}
      {helperText && !error && (
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{helperText}</div>
      )}
    </div>
  );
});
