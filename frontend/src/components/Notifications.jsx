import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client.js';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const unread = items.filter((n) => !n.isRead).length;

  const load = useCallback(() => {
    api.get('/notifications')
      .then((res) => { setItems(res.data); setError(false); })
      .catch(() => setError(true));
  }, []);

  // Refresh on page change and whenever a product is added or changed.
  useEffect(load, [load, location.pathname]);
  useEffect(() => {
    window.addEventListener('products-changed', load);
    return () => window.removeEventListener('products-changed', load);
  }, [load]);

  const update = (url) => api.patch(url).then(load).catch(() => setError(true));

  const view = (n) => {
    setOpen(false);
    if (!n.isRead) update(`/notifications/${n._id}/read`);
    navigate(`/inventory?q=${encodeURIComponent(n.productName)}`);
  };

  return (
    <div className="notify">
      <button onClick={() => setOpen(!open)} aria-expanded={open}>
        Alerts{unread > 0 && <span className="count">{unread}</span>}
      </button>
      {open && (
        <div className="panel card">
          {error && <p className="error">Could not load alerts.</p>}
          {!error && items.length === 0 && <p>No alerts.</p>}
          {unread > 0 && <button onClick={() => update('/notifications/read-all')}>Mark all as read</button>}
          {items.map((n) => (
            <div className={n.isRead ? 'alert read' : 'alert'} key={n._id}>
              <p><span className={`badge ${n.type === 'expired' ? 'expired' : 'soon'}`}>{n.type === 'expired' ? 'Expired' : 'Soon'}</span> {n.message}</p>
              <div className="actions">
                <button onClick={() => view(n)}>View</button>
                {!n.isRead && <button onClick={() => update(`/notifications/${n._id}/read`)}>Mark read</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
