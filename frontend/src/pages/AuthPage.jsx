import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorText } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';
import PasswordInput from '../components/PasswordInput.jsx';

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
    <AuthShell
      title={isRegister ? 'Create your account' : 'Welcome back'}
      subtitle={isRegister ? 'It takes less than a minute.' : 'Log in to see your inventory.'}
    >
      <form onSubmit={submit} className="stack">
        {error && <p className="message error" role="alert">{error}</p>}
        {isRegister && <label className="field">Full name<input name="name" value={form.name} onChange={set} autoComplete="name" required /></label>}
        <label className="field">Email<input name="email" type="email" value={form.email} onChange={set} autoComplete="email" required /></label>
        <PasswordInput label="Password" name="password" value={form.password} onChange={set} minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? 'new-password' : 'current-password'} required />
        {isRegister && <PasswordInput label="Confirm password" name="confirm" value={form.confirm} onChange={set} autoComplete="new-password" required />}
        {!isRegister && <Link className="forgot" to="/forgot-password">Forgot password?</Link>}
        <button className="btn primary wide" disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}</button>
      </form>
      <p className="switch">
        {isRegister ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New to Expyro? <Link to="/register">Create an account</Link></>}
      </p>
    </AuthShell>
  );
}
