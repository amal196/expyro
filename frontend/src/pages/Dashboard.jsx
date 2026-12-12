import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api/client.js';

export default function Dashboard() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products', { params: { status: 'all' } })
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!items) return <p>Loading...</p>;

  const available = items.filter((p) => p.status === 'available');
  const alerts = available.filter((p) => p.expiryStatus !== 'safe');
  const count = (list, key, value) => list.filter((p) => p[key] === value).length;
  const stats = [
    ['Total products', items.length],
    ['Available', available.length],
    ['Expiring soon', count(available, 'expiryStatus', 'soon')],
    ['Expired', count(available, 'expiryStatus', 'expired')],
    ['Consumed', count(items, 'status', 'consumed')],
    ['Discarded', count(items, 'status', 'discarded')],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid stats">
        {stats.map(([label, value]) => (
          <div className="card" key={label}><p>{label}</p><h2>{value}</h2></div>
        ))}
      </div>
      <h2>Needs attention</h2>
      {alerts.length === 0 ? <p>Nothing is expiring. <Link to="/inventory">Go to inventory</Link></p> : (
        <ul className="card">
          {alerts.map((p) => (
            <li key={p._id}>
              <span className={`badge ${p.expiryStatus}`}>{p.expiryStatus === 'soon' ? 'Expiring soon' : 'Expired'}</span> {p.name} · {p.expiryDate.split('-').reverse().join('/')}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
