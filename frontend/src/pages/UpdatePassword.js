import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

const pwRe = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

export default function UpdatePassword() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Required';
    if (!form.newPassword || !pwRe.test(form.newPassword))
      e.newPassword = 'Password: 8–16 chars, 1 uppercase, 1 special char';
    if (form.newPassword !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await api.put('/auth/update-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password updated successfully!');
      navigate(-1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const navItems = user?.role === 'admin'
    ? [{ to: '/admin', icon: '📊', label: 'Dashboard' }, { to: '/admin/users', icon: '👥', label: 'Users' }, { to: '/admin/stores', icon: '🏪', label: 'Stores' }]
    : user?.role === 'store_owner'
    ? [{ to: '/owner', icon: '📊', label: 'My Store' }]
    : [{ to: '/stores', icon: '🏪', label: 'Stores' }];

  return (
    <div className="layout">
      <Sidebar navItems={navItems} />
      <main className="main-content">
        <div style={{ maxWidth: 480 }}>
          <div className="page-header">
            <div><h1 className="page-title">Change Password</h1><p className="page-subtitle">Update your account password</p></div>
          </div>
          <div className="card">
            <form onSubmit={handleSubmit}>
              {[
                { field: 'currentPassword', label: 'Current Password' },
                { field: 'newPassword', label: 'New Password', hint: '8–16 chars, 1 uppercase, 1 special character' },
                { field: 'confirm', label: 'Confirm New Password' },
              ].map(({ field, label, hint }) => (
                <div className="form-group" key={field}>
                  <label className="form-label">{label}{hint && <span style={{ color: 'var(--text2)', fontWeight: 400 }}> — {hint}</span>}</label>
                  <input className="form-control" type="password" value={form[field]}
                    onChange={e => { setForm({ ...form, [field]: e.target.value }); setErrors({ ...errors, [field]: '' }); }} />
                  {errors[field] && <div className="form-error">{errors[field]}</div>}
                </div>
              ))}
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
