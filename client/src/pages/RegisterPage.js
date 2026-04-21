import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const getStrength = (p) => {
  if (!p) return { score: 0, label: '', color: '' };
  let s = 0;
  if (p.length >= 8) s++; if (p.length >= 12) s++;
  if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = ['#ff4444', '#ff8800', '#ffcc00', '#88cc00', '#00ff88'];
  return { score: Math.min(s, 5), label: labels[Math.min(s, 4)], color: colors[Math.min(s, 4)] };
};

const RegisterPage = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const strength = getStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) { toast.error('Fill in all fields'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try {
      setLoading(true);
      await register(form.username, form.email, form.password);
      toast.success(`Agent ${form.username} registered!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const checks = [
    [form.password.length >= 8, '8+ characters'],
    [/[A-Z]/.test(form.password), 'Uppercase letter'],
    [/[0-9]/.test(form.password), 'Number'],
    [/[^A-Za-z0-9]/.test(form.password), 'Special character'],
  ];

  return (
    <div className="page-center" style={{ position: 'relative', zIndex: 1 }}>
      <div className="card animate-fade" style={{ maxWidth: 440, width: '100%' }}>
        <h1 className="text-center mb-1" style={{ fontSize: '1.5rem', color: 'var(--green)' }}>NEW AGENT</h1>
        <p className="text-center mb-3" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text3)' }}>Register your cyber training profile</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Agent Codename</label>
            <input className="input-field" value={form.username} onChange={e => setForm({...form, username: e.target.value})} placeholder="Choose a username" autoFocus />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input className="input-field" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="your@email.com" />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input className="input-field" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Min 6 characters" />
            {form.password && (
              <>
                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                  {[0,1,2,3,4].map(i => (
                    <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < strength.score ? strength.color : 'var(--border)', transition: 'background 0.3s' }} />
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: strength.color, marginTop: 4 }}>{strength.label}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.5rem' }}>
                  {checks.map(([ok, label]) => (
                    <span key={label} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: ok ? 'var(--green2)' : 'var(--text3)', background: ok ? 'rgba(0,255,136,0.08)' : 'transparent', padding: '0.1rem 0.5rem', borderRadius: 3, border: `1px solid ${ok ? 'var(--green4)' : 'var(--border)'}` }}>
                      {ok ? '✓' : '○'} {label}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
            {loading ? '▌▌ CREATING PROFILE...' : '✓ CREATE AGENT PROFILE'}
          </button>
          <div className="text-center mt-2" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text3)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--green2)' }}>Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
