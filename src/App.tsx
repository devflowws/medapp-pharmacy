import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, createContext, useContext } from 'react';

// Stores & Hooks
import { useAuthStore } from './store/authStore';

// Components
import { ToastProvider } from './components/ui/Toast';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Verify from './pages/Verify';
import Dashboard from './pages/Dashboard';
import OrdersQueue from './pages/OrdersQueue';
import OrdersHistory from './pages/OrdersHistory';
import OrderDetail from './pages/OrderDetail';
import PharmacyProfile from './pages/PharmacyProfile';

// Layout context
interface LayoutContextType {
  sidebarWidth: number;
  setSidebarWidth: (width: number) => void;
}

const LayoutContext = createContext<LayoutContextType>({
  sidebarWidth: 280,
  setSidebarWidth: () => {},
});

export const useLayout = () => useContext(LayoutContext);

// App Layout
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarWidth, setSidebarWidth] = useState(280);

  return (
    <LayoutContext.Provider value={{ sidebarWidth, setSidebarWidth }}>
      <div className="min-h-screen" style={{ background: '#f8fafc' }}>
        <Sidebar onWidthChange={setSidebarWidth} />
        <motion.div
          animate={{ marginLeft: sidebarWidth }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="min-h-screen flex flex-col"
        >
          <Topbar />
          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key="page-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </motion.div>
      </div>
    </LayoutContext.Provider>
  );
};

// Public layout
const PublicLayout = ({ children }: { children: React.ReactNode }) => (
  <AnimatePresence mode="wait">
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      {children}
    </motion.div>
  </AnimatePresence>
);

function App() {
  const { isAuthenticated } = useAuthStore();

  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    if (isAuthenticated) return <Navigate to="/dashboard" replace />;
    return children;
  };

  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <PublicLayout>
                  <Login />
                </PublicLayout>
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <PublicLayout>
                  <Register />
                </PublicLayout>
              </PublicRoute>
            }
          />

          <Route
            path="/verify"
            element={
              <PublicLayout>
                <Verify />
              </PublicLayout>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <OrdersQueue />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders/history"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <OrdersHistory />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <OrderDetail />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <PharmacyProfile />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />

          {/* 404 */}
          <Route
            path="*"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 32, textAlign: 'center' }}>
                    <div style={{ fontSize: 72, fontWeight: 800, color: '#e2e8f0', marginBottom: 16 }}>404</div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Page introuvable</h1>
                    <p style={{ color: '#64748b', marginBottom: 24 }}>La page que vous recherchez n'existe pas.</p>
                    <a href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: '#16a34a', color: 'white', borderRadius: 12, fontWeight: 600, textDecoration: 'none' }}>
                      Retour au tableau de bord
                    </a>
                  </div>
                </AppLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
