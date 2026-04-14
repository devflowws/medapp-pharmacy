import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ChevronDown, User, LogOut, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const styles = `
  .topbar-container {
    position: sticky; top: 0; z-index: 20;
    background: rgba(255,255,255,0.9); backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(0,0,0,0.08); box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .topbar-inner { display: flex; align-items: center; justify-content: space-between; padding: 14px 32px; }
  .topbar-left { display: flex; align-items: center; gap: 16px; }
  .breadcrumb { font-size: 14px; color: #64748b; }
  .breadcrumb-current { font-size: 14px; font-weight: 600; color: #1e293b; }
  .topbar-right { display: flex; align-items: center; gap: 12px; }
  .icon-btn {
    padding: 10px; border-radius: 12px; background: transparent; border: none;
    cursor: pointer; color: #64748b; transition: all 0.2s; display: flex; align-items: center; justify-content: center;
  }
  .icon-btn:hover { background: #f1f5f9; color: #334155; }
  .user-menu-btn {
    display: flex; align-items: center; gap: 12px; padding: 6px 8px 6px 12px;
    border-radius: 14px; background: transparent; border: none; cursor: pointer; transition: all 0.2s;
  }
  .user-menu-btn:hover { background: #f8fafc; }
  .user-avatar {
    width: 36px; height: 36px; border-radius: 50%;
    background: linear-gradient(135deg, #16a34a, #15803d);
    display: flex; align-items: center; justify-content: center;
    color: white; font-size: 13px; font-weight: 700;
  }
  .user-name { font-size: 14px; font-weight: 600; color: #1e293b; }
  .user-email { font-size: 11px; color: #64748b; }
  .chevron-icon { color: #94a3b8; transition: transform 0.2s; }
  .chevron-icon.rotated { transform: rotate(180deg); }
  .dropdown-menu {
    position: absolute; right: 0; top: 100%; margin-top: 12px; width: 240px;
    background: white; border-radius: 16px; box-shadow: 0 20px 35px -10px rgba(0,0,0,0.15);
    border: 1px solid #e8edf3; overflow: hidden; z-index: 50;
  }
  .dropdown-item {
    width: 100%; display: flex; align-items: center; gap: 12px;
    padding: 12px 16px; background: none; border: none; font-size: 14px;
    color: #475569; cursor: pointer; transition: all 0.2s; text-align: left;
  }
  .dropdown-item:hover { background: #f8fafc; }
  .dropdown-item.danger { color: #dc2626; }
  .dropdown-item.danger:hover { background: #fef2f2; }
  .dropdown-divider { height: 1px; background: #f1f5f9; margin: 8px 0; }
  @media (max-width: 768px) {
    .topbar-inner { padding: 12px 20px; }
    .user-info { display: none; }
  }
`;

const Topbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const paths = {
      '/dashboard': 'Tableau de bord',
      '/orders': 'Commandes',
      '/orders/history': 'Historique des commandes',
      '/profile': 'Profil de la pharmacie',
    };
    return paths[location.pathname] || 'OrdoLive Pharmacy';
  };

  return (
    <>
      <style>{styles}</style>
      <header className="topbar-container">
        <div className="topbar-inner">
          <div className="topbar-left">
            <span className="breadcrumb-current">{getPageTitle()}</span>
          </div>
          <div className="topbar-right">
            <button className="icon-btn">
              <Bell size={20} />
            </button>
            <div ref={userMenuRef} className="relative" style={{ position: 'relative' }}>
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="user-menu-btn">
                <div className="user-avatar">
                  {user?.nom?.charAt(0)?.toUpperCase() || 'P'}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div className="user-name">{user?.nom || 'Pharmacie'}</div>
                </div>
                <ChevronDown size={16} className={`chevron-icon ${showUserMenu ? 'rotated' : ''}`} />
              </button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: 0.2 }} className="dropdown-menu">
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{user?.nom}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{user?.email}</div>
                    </div>
                    <div style={{ padding: '8px 0' }}>
                      <button onClick={() => { navigate('/profile'); setShowUserMenu(false); }} className="dropdown-item">
                        <User size={16} /> Profil
                      </button>
                    </div>
                    <div className="dropdown-divider" />
                    <div style={{ padding: '8px 0' }}>
                      <button onClick={() => { logout(); navigate('/login'); }} className="dropdown-item danger">
                        <LogOut size={16} /> Déconnexion
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Topbar;
