import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

const pwRe = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

function StatsPanel() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/admin/dashboard').then(r => setStats(r.data)).catch(() => toast.error('Failed to load stats'));
  }, []);
  if (!stats) return <div className="spinner" style={{ margin: '40px auto' }}></div>;
  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Dashboard</h1><p className="page-subtitle">Platform overview</p></div>
      </div>
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {[
          { icon: '👥', val: stats.totalUsers, label: 'Total Users' },
          { icon: '🏪', val: stats.totalStores, label: 'Total Stores' },
          { icon: '⭐', val: stats.totalRatings, label: 'Total Ratings' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div><div className="stat-val">{s.val}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SortTh({ label, field, sortBy, order, onSort }) {
  return (
    <th onClick={() => onSort(field)}>
      {label}
      <span className="sort-icon">{sortBy === field ? (order === 'ASC' ? ' ↑' : ' ↓') : ' ⇅'}</span>
    </th>
  );
}

function UsersPanel() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    api.get('/admin/users', { params: { ...filters, sortBy, order } })
      .then(r => setUsers(r.data)).catch(() => toast.error('Failed to load users'));
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (field) => {
    if (sortBy === field) setOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setOrder('ASC'); }
  };

  const validateForm = () => {
    const e = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60) e.name = 'Name: 20–60 chars';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || !pwRe.test(form.password)) e.password = 'Password: 8–16, uppercase, special char';
    if (form.address && form.address.length > 400) e.address = 'Max 400 chars';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await api.post('/admin/users', form);
      toast.success('User created'); setShowModal(false);
      setForm({ name: '', email: '', password: '', address: '', role: 'user' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Users</h1><p className="page-subtitle">Manage all platform users</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
      </div>
      <div className="search-row">
        {['name','email','address'].map(f => (
          <input key={f} className="form-control" placeholder={`Filter by ${f}...`}
            value={filters[f]} onChange={e => setFilters({ ...filters, [f]: e.target.value })} />
        ))}
        <select className="form-control" style={{ maxWidth: 140 }} value={filters.role}
          onChange={e => setFilters({ ...filters, role: e.target.value })}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr>
              {[['name','Name'],['email','Email'],['address','Address'],['role','Role']].map(([f,l]) =>
                <SortTh key={f} field={f} label={l} sortBy={sortBy} order={order} onSort={handleSort} />
              )}
              <th>Actions</th>
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td><td>{u.email}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address || '—'}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role.replace('_',' ')}</span></td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={async () => {
                      const res = await api.get(`/admin/users/${u.id}`); setDetail(res.data);
                    }}>View</button>
                  </td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text2)', padding: 32 }}>No users found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Add New User</h2>
            <form onSubmit={handleCreate}>
              {[['name','Full Name','text'],['email','Email','email'],['password','Password','password'],['address','Address','text']].map(([f,l,t]) => (
                <div className="form-group" key={f}>
                  <label className="form-label">{l}</label>
                  <input className="form-control" type={t} value={form[f]}
                    onChange={e => { setForm({ ...form, [f]: e.target.value }); setErrors({ ...errors, [f]: '' }); }} />
                  {errors[f] && <div className="form-error">{errors[f]}</div>}
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="user">Normal User</option>
                  <option value="admin">Admin</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detail && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal">
            <h2 className="modal-title">User Details</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[['Name', detail.name],['Email', detail.email],['Address', detail.address || '—'],
                ['Role', detail.role]].map(([k,v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text2)' }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{k === 'Role' ? <span className={`badge badge-${v}`}>{v.replace('_',' ')}</span> : v}</span>
                </div>
              ))}
              {detail.role === 'store_owner' && detail.store && (
                <>
                  <div style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display:'flex', justifyContent:'space-between' }}>
                    <span style={{ color: 'var(--text2)' }}>Store</span>
                    <span style={{ fontWeight: 500 }}>{detail.store.name}</span>
                  </div>
                  <div style={{ padding: '10px 0', display:'flex', justifyContent:'space-between' }}>
                    <span style={{ color: 'var(--text2)' }}>Store Rating</span>
                    <span className="rating-pill">★ {detail.avgRating} ({detail.totalRatings})</span>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StoresPanel() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});

  const load = useCallback(() => {
    api.get('/admin/stores', { params: { ...filters, sortBy, order } })
      .then(r => setStores(r.data)).catch(() => toast.error('Failed to load stores'));
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (field) => {
    if (sortBy === field) setOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setOrder('ASC'); }
  };

  const validateForm = () => {
    const e = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60) e.name = 'Name: 20–60 chars';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.address) e.address = 'Address required';
    return e;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await api.post('/admin/stores', { ...form, owner_id: form.owner_id || undefined });
      toast.success('Store created'); setShowModal(false);
      setForm({ name: '', email: '', address: '', owner_id: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Stores</h1><p className="page-subtitle">Manage all registered stores</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Store</button>
      </div>
      <div className="search-row">
        {['name','email','address'].map(f => (
          <input key={f} className="form-control" placeholder={`Filter by ${f}...`}
            value={filters[f]} onChange={e => setFilters({ ...filters, [f]: e.target.value })} />
        ))}
      </div>
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead><tr>
              {[['name','Name'],['email','Email'],['address','Address']].map(([f,l]) =>
                <SortTh key={f} field={f} label={l} sortBy={sortBy} order={order} onSort={handleSort} />
              )}
              <th>Rating</th><th>Owner</th>
            </tr></thead>
            <tbody>
              {stores.map(s => (
                <tr key={s.id}>
                  <td>{s.name}</td><td>{s.email}</td>
                  <td style={{ maxWidth: 200 }}>{s.address}</td>
                  <td><span className="rating-pill">★ {s.avgRating}</span></td>
                  <td>{s.owner ? s.owner.name : <span style={{ color: 'var(--text2)' }}>—</span>}</td>
                </tr>
              ))}
              {!stores.length && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text2)', padding: 32 }}>No stores found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Add New Store</h2>
            <form onSubmit={handleCreate}>
              {[['name','Store Name','text'],['email','Store Email','email'],['address','Address','text']].map(([f,l,t]) => (
                <div className="form-group" key={f}>
                  <label className="form-label">{l}</label>
                  <input className="form-control" type={t} value={form[f]}
                    onChange={e => { setForm({ ...form, [f]: e.target.value }); setErrors({ ...errors, [f]: '' }); }} />
                  {errors[f] && <div className="form-error">{errors[f]}</div>}
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Owner User ID <span style={{ color: 'var(--text2)', fontWeight: 400 }}>(optional)</span></label>
                <input className="form-control" type="number" value={form.owner_id}
                  onChange={e => setForm({ ...form, owner_id: e.target.value })} placeholder="Enter user ID" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Store</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="layout">
      <Sidebar navItems={[
        { to: '/admin', icon: '📊', label: 'Dashboard' },
        { to: '/admin/users', icon: '👥', label: 'Users' },
        { to: '/admin/stores', icon: '🏪', label: 'Stores' },
      ]} />
      <main className="main-content">
        <Routes>
          <Route index element={<StatsPanel />} />
          <Route path="users" element={<UsersPanel />} />
          <Route path="stores" element={<StoresPanel />} />
        </Routes>
      </main>
    </div>
  );
}
