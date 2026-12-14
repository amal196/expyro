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

  if (error) return <p className="message error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  // Five groups that never overlap and add up to the total.
  const groups = [
    ['Fresh', data.available - data.soon, '#5aa532'],
    ['Expiring soon', data.soon, '#f08c00'],
    ['Used', data.consumed, '#0e9384'],
    ['Expired', data.expired, '#d92d20'],
    ['Thrown away', data.discarded, '#8a948d'],
  ];
  const max = data.wasteByCategory[0]?.items || 1;

  return (
    <>
      <h1>Analytics</h1>
      <p className="muted">Where your food went.</p>

      <section className="card summary">
        <h2>{data.total} product{data.total === 1 ? '' : 's'} added</h2>
        <div className="stack-bar" aria-hidden="true">
          {groups.map(([label, value, color]) => value > 0 && <span key={label} style={{ flexGrow: value, background: color }} />)}
        </div>
        <ul className="legend">
          {groups.map(([label, value, color]) => (
            <li key={label}><i style={{ background: color }} />{label}<strong>{value}</strong></li>
          ))}
        </ul>
      </section>

      <section className="card waste-line">
        <strong>{data.wasteRate === null ? '-' : `${data.wasteRate}%`}</strong>
        <p>{data.wasteRate === null
          ? 'Mark food as used or thrown away to see your waste rate.'
          : `of finished food was wasted: ${data.wasted} of ${data.wasted + data.consumed} (expired + thrown away).`}</p>
      </section>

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
