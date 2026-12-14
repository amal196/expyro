import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import ProductForm, { CATEGORIES } from '../components/ProductForm.jsx';
import Icon from '../components/Icon.jsx';
import { emojiFor, showDate, timeLeft } from '../utils/food.js';
import useProductsChanged, { productsChanged } from '../utils/useProductsChanged.js';

const LABELS = { safe: 'Safe', soon: 'Expiring soon', expired: 'Expired' };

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

  useProductsChanged(load);

  const save = async (form) => {
    if (editing._id) await api.put(`/products/${editing._id}`, form);
    else await api.post('/products', form);
    setEditing(null);
    productsChanged();
  };

  const run = async (question, action) => {
    if (!window.confirm(question)) return;
    try {
      await action();
      productsChanged();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <div className="title">
        <div><h1>My inventory</h1><p className="muted">Everything in your kitchen, soonest expiry first.</p></div>
        <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" size={18} /> Add product</button>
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
          <option value="consumed">Used</option>
          <option value="discarded">Thrown away</option>
        </select>
        <select name="sort" value={filters.sort} onChange={set}>
          <option value="asc">Expiry: earliest first</option>
          <option value="desc">Expiry: latest first</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {!products && !error && <p>Loading...</p>}
      {products?.length === 0 && <div className="empty"><span aria-hidden="true">🧺</span><p>No products found.</p></div>}

      <div className="grid">
        {products?.map((p) => (
          <article className={`product ${p.status === 'available' ? p.expiryStatus : p.status}`} key={p._id}>
            <div className="product-head">
              <span className="food" aria-hidden="true">{emojiFor(p)}</span>
              <div>
                <h3>{p.name}</h3>
                <p className="muted">{p.quantity} {p.unit} · {p.category}</p>
              </div>
            </div>
            <div className="product-date">
              <span>Expires {showDate(p.expiryDate)}</span>
              {p.status === 'available' ? <span className={`badge ${p.expiryStatus}`}>{timeLeft(p.expiryDate)}</span> : <span className="badge done">{p.status === 'consumed' ? 'used' : 'thrown away'}</span>}
            </div>
            {p.notes && <p className="muted">{p.notes}</p>}
            <div className="actions">
              {p.status === 'available' && (
                <>
                  <button className="btn small" onClick={() => run(`Did you use ${p.name}?`, () => api.patch(`/products/${p._id}/status`, { status: 'consumed' }))}><Icon name="check" size={15} /> Mark used</button>
                  <button className="btn small" onClick={() => run(`Did you throw away ${p.name}?`, () => api.patch(`/products/${p._id}/status`, { status: 'discarded' }))}>Throw away</button>
                  <button className="btn small" onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                </>
              )}
              <button className="btn small danger" aria-label={`Delete ${p.name}`} onClick={() => run(`Delete ${p.name} permanently?`, () => api.delete(`/products/${p._id}`))}><Icon name="trash" size={16} /></button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
