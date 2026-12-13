import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import ProductForm, { CATEGORIES } from '../components/ProductForm.jsx';

const LABELS = { safe: 'Safe', soon: 'Expiring soon', expired: 'Expired' };
const showDate = (d) => d.split('-').reverse().join('/');

export default function Inventory() {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ search: params.get('q') || '', category: '', expiry: '', status: 'available', sort: 'asc' });
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, product = edit
  const [error, setError] = useState('');
  const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  // "View" on a notification opens this page with ?q=<product name>.
  useEffect(() => {
    const q = params.get('q');
    if (q) setFilters((f) => ({ ...f, search: q, category: '', expiry: '', status: 'available' }));
  }, [params]);

  const latest = useRef(0);
  const load = useCallback(() => {
    const request = ++latest.current; // ignore replies to older searches
    api.get('/products', { params: filters })
      .then((res) => { if (request === latest.current) { setProducts(res.data); setError(''); } })
      .catch((err) => setError(errorText(err)));
  }, [filters]);

  useEffect(load, [load]);

  const save = async (form) => {
    if (editing._id) await api.put(`/products/${editing._id}`, form);
    else await api.post('/products', form);
    setEditing(null);
    load();
    window.dispatchEvent(new Event('products-changed'));
  };

  const run = async (question, action) => {
    if (!window.confirm(question)) return;
    try {
      await action();
      load();
      window.dispatchEvent(new Event('products-changed'));
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <div className="title">
        <h1>My inventory</h1>
        <button className="primary" onClick={() => setEditing({})}>+ Add product</button>
      </div>

      {editing && <ProductForm key={editing._id || 'new'} product={editing._id ? editing : null} onSave={save} onCancel={() => setEditing(null)} />}

      <div className="filters">
        <input name="search" placeholder="Search by name" value={filters.search} onChange={set} />
        <select name="category" value={filters.category} onChange={set}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="expiry" value={filters.expiry} onChange={set}>
          <option value="">Any expiry</option>
          {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="status" value={filters.status} onChange={set}>
          <option value="available">Available</option>
          <option value="consumed">Consumed</option>
          <option value="discarded">Discarded</option>
        </select>
        <select name="sort" value={filters.sort} onChange={set}>
          <option value="asc">Expiry: earliest first</option>
          <option value="desc">Expiry: latest first</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {!products && !error && <p>Loading...</p>}
      {products?.length === 0 && <p>No products found.</p>}

      <div className="grid">
        {products?.map((p) => (
          <article className="card" key={p._id}>
            {p.status === 'available' && <span className={`badge ${p.expiryStatus}`}>{LABELS[p.expiryStatus]}</span>}
            <h3>{p.name}</h3>
            <p>{p.quantity} {p.unit} · {p.category}</p>
            <p>Expires {showDate(p.expiryDate)}</p>
            {p.notes && <p>{p.notes}</p>}
            <div className="actions">
              {p.status === 'available' && (
                <>
                  <button onClick={() => run(`Mark ${p.name} as consumed?`, () => api.patch(`/products/${p._id}/status`, { status: 'consumed' }))}>Consumed</button>
                  <button onClick={() => run(`Mark ${p.name} as discarded?`, () => api.patch(`/products/${p._id}/status`, { status: 'discarded' }))}>Discarded</button>
                  <button onClick={() => setEditing(p)}>Edit</button>
                </>
              )}
              <button onClick={() => run(`Delete ${p.name} permanently?`, () => api.delete(`/products/${p._id}`))}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
