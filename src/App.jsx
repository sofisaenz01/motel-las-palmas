import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ConfigProvider } from './context/ConfigContext';
import { OperacionProvider } from './context/OperacionContext';
import CierreCaja from './pages/CierreCaja';
import Dashboard from './pages/Dashboard';
import Habitaciones from './pages/Habitaciones';
import Login from './pages/Login';
import Reservas from './pages/Reservas';
import Ventas from './pages/Ventas';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ConfigProvider>
          <OperacionProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: '14px',
                  background: '#111827',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '500',
                },
              }}
            />

            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="habitaciones" element={<Habitaciones />} />
                <Route path="reservas" element={<Reservas />} />
                <Route path="ventas" element={<Ventas />} />
                <Route path="cierre" element={<CierreCaja />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </OperacionProvider>
        </ConfigProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
