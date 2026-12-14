import { useEffect, useState } from 'react';
import api, { errorText } from '../api/client.js';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/waste')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const stats = [
    ['Products added', data.total],
    ['Fresh', data.available],
    ['Used', data.consumed],
    ['Thrown away', data.discarded],
    ['Expired', data.expired],
    ['Waste rate', data.wasteRate === null ? '-' : `${data.wasteRate}%`],
  ];
  const max = data.wasteByCategory[0]?.items || 1;

  return (
    <>
      <h1>Analytics</h1>
      <p className="muted">How much you use, and how much goes to waste.</p>
      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}><strong>{value}</strong><span className="muted">{label}</span></div>
        ))}
      </div>
      <p className="note">Counts are number of products, not quantity. Waste rate = (thrown away + expired) ÷ (used + thrown away + expired). Deleted products are not included.</p>
      <h2>Waste by category</h2>
      {data.wasteByCategory.length === 0 ? <p>No waste yet. Great job!</p> : (
        <div className="card">
          {data.wasteByCategory.map((row) => (
            <div className="bar-row" key={row.category}>
              <span>{row.category}</span>
              <div className="bar"><div style={{ width: `${(row.items / max) * 100}%` }} /></div>
              <strong>{row.items}</strong>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
