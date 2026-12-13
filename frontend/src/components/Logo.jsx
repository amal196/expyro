import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="Expyro home">
      <span className="logo-mark"><Icon name="leaf" size={22} /></span>
      <span className="logo-word">Expyro</span>
    </Link>
  );
}
