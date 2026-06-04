import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

function StarRating({ value, onChange, readonly }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars">
      {[1,2,3,4,5].map(n => (
        <span key={n}
          className={`star ${n <= (hover || value) ? 'filled' : 'empty'}`}
          onClick={() => !readonly && onChange && onChange(n)}
          onMouseEnter={() => !readonly && setHover(n)}
          onMouseLeave={() => !readonly && setHover(0)}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
        >★</span>
      ))}
    </div>
  );
}

function RatingModal({ store, onClose, onSuccess }) {
  const [rating, setRating] = useState(store.userRating || 0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!rating) { toast.warning('Please select a rating'); return; }
    setLoading(true);
    try {
      await api.post('/stores/rate', { store_id: store.id, rating });
      toast.success(store.userRating ? 'Rating updated!' : 'Rating submitted!');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">{store.userRating ? 'Update Rating' : 'Rate Store'}</h2>
        <p style={{ color: 'var(--text2)', marginBottom: 20 }}>{store.name}</p>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '20px 0' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text2)' }}>Select your rating</div>
          <div style={{ transform: 'scale(1.6)', transformOrigin: 'center' }}>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--star)' }}>
            {rating ? ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating] : '—'}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !rating}>
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('grid');

  const load = useCallback(() => {
    api.get('/stores', { params: { ...filters, sortBy, order } })
      .then(r => setStores(r.data))
      .catch(() => toast.error('Failed to load stores'));
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (field) => {
    if (sortBy === field) setOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setOrder('ASC'); }
  };

  return (
    <div className="layout">
      <Sidebar navItems={[{ to: '/stores', icon: '🏪', label: 'Stores' }]} />
      <main className="main-content">
        <div className="page-header">
          <div><h1 className="page-title">Stores</h1><p className="page-subtitle">Browse and rate stores on the platform</p></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`btn btn-secondary btn-sm ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')}>⊞ Grid</button>
            <button className={`btn btn-secondary btn-sm ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>☰ List</button>
          </div>
        </div>

        <div className="search-row">
          <input className="form-control" placeholder="Search by name..." value={filters.name}
            onChange={e => setFilters({ ...filters, name: e.target.value })} />
          <input className="form-control" placeholder="Search by address..." value={filters.address}
            onChange={e => setFilters({ ...filters, address: e.target.value })} />
        </div>

        {view === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {stores.map(s => (
              <div className="store-card" key={s.id}>
                <div className="store-name">{s.name}</div>
                <div className="store-addr">📍 {s.address}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginBottom: 4 }}>Overall Rating</div>
                    <span className="rating-pill">★ {s.avgRating} <span style={{ opacity: 0.7 }}>({s.totalRatings})</span></span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginBottom: 4 }}>Your Rating</div>
                    {s.userRating
                      ? <span style={{ color: 'var(--star)', fontWeight: 700 }}>{'★'.repeat(s.userRating)}{'☆'.repeat(5 - s.userRating)}</span>
                      : <span style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Not rated</span>
                    }
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => setSelected(s)}>
                  {s.userRating ? '✎ Update Rating' : '★ Rate Store'}
                </button>
              </div>
            ))}
            {!stores.length && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 48, color: 'var(--text2)' }}>
                No stores found
              </div>
            )}
          </div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  {[['name','Store Name'],['address','Address']].map(([f,l]) => (
                    <th key={f} onClick={() => handleSort(f)} style={{ cursor: 'pointer' }}>
                      {l}{sortBy === f ? (order === 'ASC' ? ' ↑' : ' ↓') : ' ⇅'}
                    </th>
                  ))}
                  <th>Overall Rating</th><th>Your Rating</th><th>Action</th>
                </tr></thead>
                <tbody>
                  {stores.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.address}</td>
                      <td><span className="rating-pill">★ {s.avgRating}</span></td>
                      <td>{s.userRating
                        ? <span style={{ color: 'var(--star)' }}>{'★'.repeat(s.userRating)}</span>
                        : <span style={{ color: 'var(--text2)' }}>—</span>}
                      </td>
                      <td>
                        <button className="btn btn-primary btn-sm" onClick={() => setSelected(s)}>
                          {s.userRating ? '✎ Update' : '★ Rate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!stores.length && <tr><td colSpan={5} style={{ textAlign:'center', color:'var(--text2)', padding:32 }}>No stores found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selected && <RatingModal store={selected} onClose={() => setSelected(null)} onSuccess={load} />}
      </main>
    </div>
  );
}
