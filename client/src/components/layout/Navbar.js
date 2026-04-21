import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const score = user?.totalScore || 0;
  const tier = score < 200 ? 'RECRUIT' : score < 500 ? 'AGENT' : score < 1000 ? 'SPECIALIST' : score < 2000 ? 'ANALYST' : 'EXPERT';

  const links = [
    { to: '/dashboard',   label: 'HQ'         },
    { to: '/learn',       label: 'Intel'       },
    { to: '/chat-sim',    label: 'Simulation'  },
    { to: '/tools',       label: 'Tools'       },
    { to: '/leaderboard', label: 'Ranks'       },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <nav className={styles.nav}>
      <div className={styles.brand} onClick={() => navigate('/dashboard')}>
        <span className={styles.brandIcon}>▣</span>
        CYBERGUARD
      </div>

      {/* Desktop links */}
      <div className={`${styles.links} ${menuOpen ? styles.open : ''}`}>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {l.label}
          </NavLink>
        ))}
      </div>

      {/* Right side */}
      <div className={styles.right}>
        <div className={styles.userInfo} onClick={() => navigate('/profile')}>
          <span className={styles.tierBadge}>{tier}</span>
          <span className={styles.username}>{user?.username}</span>
          <span className={styles.score}>{score.toLocaleString()} pts</span>
        </div>
        <button className={`btn btn-danger btn-sm btn-auto`} onClick={handleLogout}>EXIT</button>
        <button className={styles.menuToggle} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

// Offline indicator (appended at module level — unused but noted in README)
