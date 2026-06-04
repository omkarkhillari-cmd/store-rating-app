import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sortOrder, setSortOrder] = useState('DESC');

  useEffect(() => {
    api.get('/stores/owner/dashboard')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, []);

  if (!data) return <div className="loading-screen"><div className="spinner"></div></div>;

  const sorted = [...data.ratings].sort((a, b) => {
    return sortOrder === 'DESC' ? b.rating - a.rating : a.rating - b.rating;
  });

  return (
    <div className="layout">
      <Sidebar navItems={[{ to: '/owner', icon: '📊', label: 'My Store' }]} />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">{data.store.name}</h1>
            <p className="page-subtitle">📍 {data.store.address}</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div>
              <div className="stat-val" style={{ color: 'var(--star)' }}>{data.avgRating}</div>
              <div className="stat-label">Average Rating</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div>
              <div className="stat-val">{data.totalRatings}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.2rem' }}>User Ratings</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC')}>
            Sort by Rating {sortOrder === 'DESC' ? '↓' : '↑'}
          </button>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>User Name</th><th>Email</th>
                <th onClick={() => setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC')} style={{ cursor: 'pointer' }}>
                  Rating {sortOrder === 'DESC' ? '↓' : '↑'}
                </th>
                <th>Submitted On</th>
              </tr></thead>
              <tbody>
                {sorted.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.user.name}</td>
                    <td style={{ color: 'var(--text2)' }}>{r.user.email}</td>
                    <td>
                      <span style={{ color: 'var(--star)', letterSpacing: 2 }}>
                        {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                      </span>
                      <span style={{ marginLeft: 8, color: 'var(--text2)', fontSize: '0.85rem' }}>({r.rating}/5)</span>
                    </td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>
                      {new Date(r.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
                {!sorted.length && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text2)', padding: 40 }}>
                    No ratings yet. Share your store with customers!
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
