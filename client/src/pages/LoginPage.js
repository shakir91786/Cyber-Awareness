import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) { toast.error('Fill in all fields'); return; }
    try {
      setLoading(true);
      await login(username, password);
      toast.success(`Welcome back, Agent ${username}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-center" style={{ position: 'relative', zIndex: 1 }}>
      <div className="card animate-fade" style={{ maxWidth: 440, width: '100%' }}>
        <div className="text-center mb-3">
          <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.7rem', color: 'var(--text3)', letterSpacing: 3, marginBottom: '0.5rem' }}>CYBER SHIELD ACADEMY</div>
          <h1 style={{ fontSize: '2rem', color: 'var(--green)', marginBottom: '0.25rem' }}>CYBER<span style={{ color: 'var(--green2)' }}> AWARENESS</span></h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text3)', letterSpacing: 1 }}>Interactive Cyber Awareness Training</p>
        </div>

        {/* Demo credentials hint
        <div style={{ background: 'rgba(0,255,136,0.04)', border: '1px solid var(--border)', borderRadius: 6, padding: '0.75rem 1rem', marginBottom: '0.8rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text3)' }}>
          <div style={{ marginBottom: '0.3rem' }}>
            <span style={{ color: 'var(--green2)' }}>demo</span> / <span style={{ color: 'var(--amber)' }}>demo123</span>
            {'  |  '}
            <span style={{ color: 'var(--purple)' }}>admin</span> / <span style={{ color: 'var(--amber)' }}>admin123</span>
          </div>
          <div style={{ color: 'var(--text3)', fontSize: '0.68rem' }}>
            Works offline without MongoDB — or start the backend for full persistence
          </div>
        </div> */}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Agent Codename</label>
            <input className="input-field" value={username} onChange={e => setUsername(e.target.value)} placeholder="username" autoFocus />
          </div>
          <div className="input-group">
            <label className="input-label">Access Code</label>
            <input className="input-field" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
            {loading ? '▌▌ AUTHENTICATING...' : '▶ INITIALIZE SESSION'}
          </button>
          <div className="text-center mt-2" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text3)' }}>
            No profile?{' '}
            <Link to="/register" style={{ color: 'var(--green2)' }}>Register as new agent</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
