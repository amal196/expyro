import { useState } from 'react';
import api, { errorText } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import PasswordInput from '../components/PasswordInput.jsx';

// One small form with its own message and busy state.
function Section({ title, note, button, danger, onSubmit, children }) {
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const text = await onSubmit();
      if (text) setMessage({ type: 'success', text });
    } catch (err) {
      setMessage({ type: 'error', text: errorText(err) });
    }
    setBusy(false);
  };
  return (
    <form className={danger ? 'card stack danger-zone' : 'card stack'} onSubmit={submit}>
      <div><h2>{title}</h2><p className="muted">{note}</p></div>
      {message && <p className={`message ${message.type}`} role="status">{message.text}</p>}
      {children}
      <button className={danger ? 'btn delete' : 'btn primary'} disabled={busy}>{button}</button>
    </form>
  );
}

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const set = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

  const saveName = async () => {
    setUser((await api.patch('/auth/me', { name })).data.user);
    return 'Name updated';
  };
  const savePassword = async () => {
    const res = await api.patch('/auth/password', passwords);
    setPasswords({ currentPassword: '', newPassword: '' });
    return res.data.message;
  };
  const removeAccount = async () => {
    if (!window.confirm('Delete your account and all your food records? This cannot be undone.')) return null;
    await api.delete('/auth/me', { data: { password: confirmPassword } });
    setUser(null);
    return null;
  };

  return (
    <>
      <div className="title">
        <div><h1>Settings</h1><p className="muted">{user.email}</p></div>
        <button className="btn" onClick={logout}><Icon name="logout" size={18} /> Logout</button>
      </div>
      <div className="settings">
        <Section title="Your name" note="Shown on your account." button="Save name" onSubmit={saveName}>
          <label className="field">Full name<input value={name} onChange={(e) => setName(e.target.value)} maxLength="60" required /></label>
        </Section>
        <Section title="Password" note="Use at least 8 characters." button="Change password" onSubmit={savePassword}>
          <PasswordInput label="Current password" name="currentPassword" value={passwords.currentPassword} onChange={set} autoComplete="current-password" required />
          <PasswordInput label="New password" name="newPassword" value={passwords.newPassword} onChange={set} minLength={8} autoComplete="new-password" required />
        </Section>
        <Section title="Delete account" note="Removes your email, products and alerts for good." button="Delete my account" danger onSubmit={removeAccount}>
          <PasswordInput label="Enter your password to confirm" name="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="current-password" required />
        </Section>
      </div>
    </>
  );
}
