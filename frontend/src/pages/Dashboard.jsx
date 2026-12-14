import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import Icon from '../components/Icon.jsx';
import Ring from '../components/Ring.jsx';
import useProductsChanged from '../utils/useProductsChanged.js';
import { emojiFor, showDate, timeLeft } from '../utils/food.js';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};

function List({ items, empty }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  return (
    <ul className="rows">
      {items.map((p) => (
        <li key={p._id}>
          <span className="food" aria-hidden="true">{emojiFor(p)}</span>
          <div><strong>{p.name}</strong><span className="muted">{showDate(p.expiryDate)}</span></div>
          <span className={`badge ${p.expiryStatus}`}>{timeLeft(p.expiryDate)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/products', { params: { status: 'all' } })
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);
  useProductsChanged(load);

  if (error) return <p className="message error">{error}</p>;
  if (!items) return <p>Loading...</p>;

  const count = (status) => items.filter((p) => p.status === status).length;
  const available = items.filter((p) => p.status === 'available');
  const expired = available.filter((p) => p.expiryStatus === 'expired');
  const soon = available.filter((p) => p.expiryStatus === 'soon');
  const used = count('consumed');
  const wasted = count('discarded') + expired.length;
  const alerts = [...expired, ...soon].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const recent = available.filter((p) => p.expiryStatus !== 'expired').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const saved = used + wasted ? Math.round((used / (used + wasted)) * 100) : null;
  const stats = [
    ['Total products', items.length, 'box', 'blue'],
    ['Fresh', available.length - expired.length, 'leaf', 'green'],
    ['Expiring soon', soon.length, 'clock', 'orange'],
    ['Expired', expired.length, 'alert', 'red'],
    ['Used', used, 'check', 'teal'],
    ['Wasted', wasted, 'trash', 'grey'],
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{greeting()}</h1>
          <p>{alerts.length ? `${alerts.length} item${alerts.length > 1 ? 's need' : ' needs'} your attention.` : 'Your kitchen is looking fresh.'}</p>
          <Link className="btn lime" to="/inventory"><Icon name="plus" size={18} /> Manage food</Link>
        </div>
        <Ring value={saved} label="food saved" />
      </section>
      <div className="stats">
        {stats.map(([label, value, icon, tone]) => (
          <div className="stat" key={label}>
            <span className={`stat-icon ${tone}`}><Icon name={icon} /></span>
            <strong>{value}</strong>
            <span className="muted">{label}</span>
          </div>
        ))}
      </div>
      <p className="note">Wasted includes thrown away and expired food. Food saved = used ÷ (used + wasted).</p>
      <div className="columns">
        <section className="card"><h2>Needs attention</h2><List items={alerts} empty="All your food is safe." /></section>
        <section className="card"><h2>Recently added</h2><List items={recent} empty="Add your first product from Inventory." /></section>
      </div>
    </>
  );
}
