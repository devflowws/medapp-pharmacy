import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  History,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Activity,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const styles = `
  .sidebar-container {
    position: fixed; left: 0; top: 0; height: 100vh; z-index: 30;
    display: flex; flex-direction: column;
    background: linear-gradient(180deg, #14532d 0%, #166534 50%, #15803d 100%);
    box-shadow: 4px 0 20px rgba(0,0,0,0.15); overflow: hidden;
  }
  .sidebar-logo {
    display: flex; align-items: center; justify-content: space-between;
    padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .logo-text { font-size: 22px; font-weight: 700; color: white; }
  .logo-sub { font-size: 9px; color: rgba(255,255,255,0.6); letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }
  .sidebar-toggle {
    width: 32px; height: 32px; border-radius: 8px; background: transparent;
    border: none; cursor: pointer; display: flex; align-items: center;
    justify-content: center; color: rgba(255,255,255,0.6); transition: all 0.2s;
  }
  .sidebar-toggle:hover { background: rgba(255,255,255,0.1); color: white; }
  .sidebar-nav { flex: 1; padding: 24px 12px; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; }
  .nav-link {
    position: relative; display: flex; align-items: center; gap: 12px;
    padding: 12px; border-radius: 12px; font-size: 14px; font-weight: 500;
    text-decoration: none; transition: all 0.2s; color: rgba(255,255,255,0.7);
  }
  .nav-link:hover { background: rgba(255,255,255,0.08); color: white; }
  .nav-link.active { background: rgba(255,255,255,0.12); color: white; }
  .nav-link .nav-icon { color: rgba(255,255,255,0.5); }
  .nav-link:hover .nav-icon, .nav-link.active .nav-icon { color: #86efac; }
  .sidebar-bottom { padding: 16px 12px; border-top: 1px solid rgba(255,255,255,0.1); }
  .logout-btn {
    width: 100%; display: flex; align-items: center; gap: 12px;
    padding: 12px; border-radius: 12px; background: transparent;
    border: none; cursor: pointer; color: rgba(239,68,68,0.8); font-size: 14px; font-weight: 500;
  }
  .logout-btn:hover { background: rgba(239,68,68,0.15); color: #f87171; }
  .nav-tooltip {
    position: absolute; left: 100%; margin-left: 12px; padding: 6px 12px;
    background: #1e293b; color: white; font-size: 12px; border-radius: 8px;
    opacity: 0; pointer-events: none; white-space: nowrap; z-index: 40;
  }
  .nav-link:hover .nav-tooltip { opacity: 1; }
`;

const navItems = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Commandes', icon: ShoppingCart, path: '/orders' },
  { label: 'Historique', icon: History, path: '/orders/history' },
  { label: 'Profil', icon: User, path: '/profile' },
];

const Sidebar = ({ onWidthChange }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleToggle = () => {
    const newCollapsed = !collapsed;
    setCollapsed(newCollapsed);
    onWidthChange?.(newCollapsed ? 80 : 280);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <style>{styles}</style>
      <motion.aside initial={false} animate={{ width: collapsed ? 80 : 280 }} transition={{ duration: 0.3 }} className="sidebar-container">
        <div className="sidebar-logo">
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                <div className="logo-text">OrdoLive</div>
                <div className="logo-sub">Pharmacy</div>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={handleToggle} className="sidebar-toggle">
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/dashboard'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {({ isActive }) => (
                <>
                  <item.icon size={20} className="nav-icon" />
                  <AnimatePresence mode="wait">
                    {!collapsed && (
                      <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.2 }}>
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {collapsed && <div className="nav-tooltip">{item.label}</div>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={20} />
            <AnimatePresence mode="wait">
              {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Déconnexion</motion.span>}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
