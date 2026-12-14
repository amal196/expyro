import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import Icon from '../components/Icon.jsx';
import Ring from '../components/Ring.jsx';
import StatTile from '../components/StatTile.jsx';
import useProductsChanged from '../utils/useProductsChanged.js';
import { emojiFor, showDate, timeLeft } from '../utils/food.js';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};

function Panel({ id, title, items, empty, active }) {
  return (
    <section className={`panel-list card ${active === id ? 'active' : ''}`}>
      <h2>{title} <span className="chip">{items.length}</span></h2>
      {items.length === 0 ? <p className="muted">{empty}</p> : (
        <ul className="rows" tabIndex="0" aria-label={title}>
          {items.map((p) => (
            <li key={p._id}>
              <span className="food" aria-hidden="true">{emojiFor(p)}</span>
              <div><strong>{p.name}</strong><span className="muted">{showDate(p.expiryDate)}</span></div>
              <span className={`badge ${p.expiryStatus}`}>{timeLeft(p.expiryDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('attention'); // only used on phones

  const load = useCallback(() => {
    api.get('/products', { params: { status: 'all' } })
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);
  useProductsChanged(load);

  if (error) return <p className="message error">{error}</p>;
  if (!items) return <p>Loading...</p>;

  // Every product is in exactly one group, so the numbers always add up.
  const available = items.filter((p) => p.status === 'available');
  const group = (status) => available.filter((p) => p.expiryStatus === status);
  const fresh = group('safe');
  const soon = group('soon');
  const expired = group('expired');
  const used = items.filter((p) => p.status === 'consumed').length;
  const thrown = items.filter((p) => p.status === 'discarded').length;
  const finished = used + thrown + expired.length;
  const saved = finished ? Math.round((used / finished) * 100) : null;
  const attention = [...expired, ...soon].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const recent = [...fresh, ...soon].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="dash">
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{greeting()}</h1>
          <p>You have <b>{available.length}</b> item{available.length === 1 ? '' : 's'} in your kitchen.</p>
          <Link className="btn lime" to="/inventory"><Icon name="plus" size={18} /> Manage food</Link>
        </div>
        <div className="floaters" aria-hidden="true"><span>🥑</span><span>🥛</span><span>🍎</span></div>
        <Ring value={saved} label="food saved" />
      </section>

      <div className="tiles">
        <StatTile label="Fresh" value={fresh.length} icon="leaf" tone="green" />
        <StatTile label="Expiring soon" value={soon.length} icon="clock" tone="orange" />
        <StatTile label="Expired" value={expired.length} icon="alert" tone="red" />
        <div className="tile history tilt">
          <span className="history-title">Finished earlier</span>
          <span><b>{used}</b> used</span>
          <span><b>{thrown}</b> thrown away</span>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'attention' ? 'on' : ''} onClick={() => setTab('attention')}>Needs attention ({attention.length})</button>
        <button className={tab === 'recent' ? 'on' : ''} onClick={() => setTab('recent')}>Recently added</button>
      </div>
      <div className="lists">
        <Panel id="attention" active={tab} title="Needs attention" items={attention} empty="All your food is safe." />
        <Panel id="recent" active={tab} title="Recently added" items={recent} empty="Add your first product from Inventory." />
      </div>
    </div>
  );
}
