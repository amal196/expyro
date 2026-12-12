import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorText } from '../api/client.js';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const auth = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (isRegister && form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    setError('');
    try {
      await (isRegister ? auth.register(form) : auth.login(form));
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="card auth" onSubmit={submit}>
      <h1>Expyro</h1>
      <p>{isRegister ? 'Create your account' : 'Log in to your inventory'}</p>
      {error && <p className="error">{error}</p>}
      {isRegister && <label>Full name<input name="name" value={form.name} onChange={set} required /></label>}
      <label>Email<input name="email" type="email" value={form.email} onChange={set} required /></label>
      <label>Password<input name="password" type="password" minLength={isRegister ? 8 : undefined} value={form.password} onChange={set} required /></label>
      {isRegister && <label>Confirm password<input name="confirm" type="password" value={form.confirm} onChange={set} required /></label>}
      <button className="primary" disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}</button>
      <p>{isRegister ? <Link to="/login">I already have an account</Link> : <Link to="/register">Create an account</Link>}</p>
    </form>
  );
}
