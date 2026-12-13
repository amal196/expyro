import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  return (
    <>
      <h1>Profile</h1>
      <div className="card profile">
        <span className="avatar big">{user.name.charAt(0).toUpperCase()}</span>
        <h2>{user.name}</h2>
        <p className="muted">{user.email}</p>
        <button className="btn" onClick={logout}><Icon name="logout" size={18} /> Logout</button>
      </div>
    </>
  );
}
