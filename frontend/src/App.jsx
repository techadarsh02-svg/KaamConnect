import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LandingPage from './pages/LandingPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import SearchPage from './pages/SearchPage';
import WorkerProfilePage from './pages/WorkerProfilePage';
import LaborDetailPage from './pages/LaborDetailPage';
import LaborProfileSetup from './pages/LaborProfileSetup';
import LaborDashboard from './pages/LaborDashboard';
import HirerDashboard from './pages/HirerDashboard';
import AdminDashboard from './pages/AdminDashboard';

function Spinner() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:16 }}>
      <div style={{ width:40, height:40, border:'3px solid #E8DDD0', borderTopColor:'#F7941D', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={{ color:'#6B5B45', fontSize:14 }}>Loading...</span>
    </div>
  );
}

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'labor') return <LaborDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <HirerDashboard />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/"        element={<LandingPage />} />
      <Route path="/login"   element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route path="/search"  element={<SearchPage />} />

      {/* Worker profile — public view (must come BEFORE /labor/:id) */}
      <Route path="/worker/:id" element={<WorkerProfilePage />} />

      {/* Booking form — hirer only */}
      <Route path="/labor/:id" element={<LaborDetailPage />} />

      {/* Labor profile setup — labor only */}
      <Route path="/labor/setup" element={
        <PrivateRoute roles={['labor']}><LaborProfileSetup /></PrivateRoute>
      } />

      {/* Dashboard — role-based */}
      <Route path="/dashboard" element={
        <PrivateRoute><DashboardRouter /></PrivateRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'Poppins', sans-serif",
              fontSize: 14,
              borderRadius: 12,
              border: '1px solid #E8DDD0',
              boxShadow: '0 8px 32px rgba(26,18,9,0.15)',
            },
            success: { iconTheme: { primary: '#F7941D', secondary: 'white' } },
            error: { iconTheme: { primary: '#C41E3A', secondary: 'white' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
