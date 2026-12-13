import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errorText } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';
import PasswordInput from '../components/PasswordInput.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setError('');
    try {
      const res = await api.post('/auth/reset-password', { token: params.get('token'), password: form.password });
      setDone(res.data.message);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Use at least 8 characters.">
      {done ? <p className="message success" role="status">{done}</p> : (
        <form onSubmit={submit} className="stack">
          {error && <p className="message error" role="alert">{error}</p>}
          <PasswordInput label="New password" name="password" value={form.password} onChange={set} minLength={8} autoComplete="new-password" required />
          <PasswordInput label="Confirm new password" name="confirm" value={form.confirm} onChange={set} autoComplete="new-password" required />
          <button className="btn primary wide">Change password</button>
        </form>
      )}
      <p className="switch"><Link to="/login">Go to log in</Link></p>
    </AuthShell>
  );
}
