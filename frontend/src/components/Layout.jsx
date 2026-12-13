import { NavLink, Outlet } from 'react-router-dom';
import Notifications from './Notifications.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header>
        <strong>Expyro</strong>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/inventory">Inventory</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <Notifications />
        <span className="who">{user.name}</span>
        <button onClick={logout}>Logout</button>
      </header>
      <main><Outlet /></main>
    </>
  );
}
