import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './assets/global.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { GameProvider } from './context/GameContext';

import MatrixBackground  from './components/layout/MatrixBackground';
import Navbar            from './components/layout/Navbar';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import DashboardPage     from './pages/DashboardPage';
import GamePage          from './pages/GamePage';
import LearnPage         from './pages/LearnPage';
import LeaderboardPage   from './pages/LeaderboardPage';
import ChatSimPage       from './pages/ChatSimPage';
import ToolsPage         from './pages/ToolsPage';
import AdminPage         from './pages/AdminPage';
import ProfilePage       from './pages/ProfilePage';

// Protected route wrapper
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-center" style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>LOADING...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

// Admin route wrapper
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login"    element={!user ? <LoginPage />    : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard"   element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/game/:id"    element={<PrivateRoute><GamePage /></PrivateRoute>} />
        <Route path="/learn"       element={<PrivateRoute><LearnPage /></PrivateRoute>} />
        <Route path="/leaderboard" element={<PrivateRoute><LeaderboardPage /></PrivateRoute>} />
        <Route path="/chat-sim"    element={<PrivateRoute><ChatSimPage /></PrivateRoute>} />
        <Route path="/tools"       element={<PrivateRoute><ToolsPage /></PrivateRoute>} />
        <Route path="/profile"     element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/admin"       element={<PrivateRoute><AdminRoute><AdminPage /></AdminRoute></PrivateRoute>} />
        <Route path="*"            element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <GameProvider>
          <MatrixBackground />
          <AppRoutes />
          <ToastContainer
            position="top-right"
            autoClose={3000}
            theme="dark"
            toastStyle={{ background: 'rgba(10,26,16,0.98)', border: '1px solid #2a6a3a', color: '#c0ffd8', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
          />
        </GameProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
