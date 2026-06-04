import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ to, icon, children }) => (
  <NavLink to={to} className={({ isActive }) => isActive ? 'active' : ''}>
    <span>{icon}</span>{children}
  </NavLink>
);

export default function Sidebar({ navItems }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        ★ RateStore
        <span>Platform</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavItem key={item.to} to={item.to} icon={item.icon}>{item.label}</NavItem>
        ))}
        <NavLink to="/update-password">
          <span>🔑</span>Change Password
        </NavLink>
      </nav>
      <div className="sidebar-user">
        <div className="sidebar-user-name">{user?.name?.split(' ')[0]}</div>
        <div className="sidebar-user-role">{user?.role?.replace('_', ' ')}</div>
        <button className="sidebar-btn" style={{ marginTop: 12, color: 'var(--danger)' }} onClick={handleLogout}>
          <span>↩</span> Logout
        </button>
      </div>
    </aside>
  );
}
