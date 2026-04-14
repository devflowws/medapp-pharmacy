import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

const styles = `
  .protected-loading {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    background: #f8fafc; flex-direction: column; gap: 16px;
  }
  .spinner {
    width: 48px; height: 48px; border: 3px solid #e2e8f0;
    border-top-color: #16a34a; border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <>
        <style>{styles}</style>
        <div className="protected-loading">
          <div className="spinner" />
          <p style={{ fontSize: 13, fontWeight: 500, color: '#64748b' }}>Chargement...</p>
        </div>
      </>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
