import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Notifications from './Notifications.jsx';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';

const LINKS = [
  ['/dashboard', 'Dashboard', 'home'],
  ['/inventory', 'Inventory', 'box'],
  ['/analytics', 'Analytics', 'chart'],
  ['/profile', 'Settings', 'user'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo to="/dashboard" />
        <nav>
          {LINKS.map(([to, label, icon]) => (
            <NavLink to={to} key={to}><Icon name={icon} /><span>{label}</span></NavLink>
          ))}
        </nav>
        <button className="logout" onClick={logout}><Icon name="logout" /> Logout</button>
      </aside>
      <div className="content">
        <header className="topbar">
          <div className="top-logo"><Logo to="/dashboard" /></div>
          <div className="top-right">
            <Notifications />
            <Link to="/profile" className="avatar" aria-label="Your profile">{user.name.charAt(0).toUpperCase()}</Link>
          </div>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  );
}
