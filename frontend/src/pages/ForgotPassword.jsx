import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setSent((await api.post('/auth/forgot-password', { email })).data.message);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <AuthShell title="Forgot password?" subtitle="We will email you a link to set a new one.">
      {sent ? <p className="message success" role="status">{sent}</p> : (
        <form onSubmit={submit} className="stack">
          {error && <p className="message error" role="alert">{error}</p>}
          <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <button className="btn primary wide" disabled={busy}>{busy ? 'Sending...' : 'Send reset link'}</button>
        </form>
      )}
      <p className="switch"><Link to="/login">Back to log in</Link></p>
    </AuthShell>
  );
}
