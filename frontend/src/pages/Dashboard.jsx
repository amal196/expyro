import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { EMOJI, showDate, timeLeft } from '../utils/food.js';

function List({ items, empty }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  return (
    <ul className="rows">
      {items.map((p) => (
        <li key={p._id}>
          <span className="food" aria-hidden="true">{EMOJI[p.category]}</span>
          <div><strong>{p.name}</strong><span className="muted">{showDate(p.expiryDate)}</span></div>
          <span className={`badge ${p.expiryStatus}`}>{timeLeft(p.expiryDate)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products', { params: { status: 'all' } })
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <p className="message error">{error}</p>;
  if (!items) return <p>Loading...</p>;

  const available = items.filter((p) => p.status === 'available');
  const alerts = available.filter((p) => p.expiryStatus !== 'safe').sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const recent = [...available].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const count = (list, key, value) => list.filter((p) => p[key] === value).length;
  const stats = [
    ['Total products', items.length, 'box', 'blue'],
    ['Available', available.length, 'leaf', 'green'],
    ['Expiring soon', count(available, 'expiryStatus', 'soon'), 'clock', 'orange'],
    ['Expired', count(available, 'expiryStatus', 'expired'), 'alert', 'red'],
    ['Consumed', count(items, 'status', 'consumed'), 'check', 'teal'],
    ['Discarded', count(items, 'status', 'discarded'), 'trash', 'grey'],
  ];

  return (
    <>
      <section className="hero">
        <div>
          <h1>Hi, {user.name.split(' ')[0]} 👋</h1>
          <p>{alerts.length ? `${alerts.length} item${alerts.length > 1 ? 's need' : ' needs'} your attention.` : 'Nothing is expiring right now.'}</p>
        </div>
        <Link className="btn lime" to="/inventory"><Icon name="plus" size={18} /> Manage food</Link>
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
      <div className="columns">
        <section className="card"><h2>Needs attention</h2><List items={alerts} empty="All your food is safe." /></section>
        <section className="card"><h2>Recently added</h2><List items={recent} empty="Add your first product from Inventory." /></section>
      </div>
    </>
  );
}
