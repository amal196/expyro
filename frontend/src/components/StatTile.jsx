import Icon from './Icon.jsx';
import useCountUp from '../utils/useCountUp.js';

export default function StatTile({ label, value, icon, tone }) {
  const shown = useCountUp(value);
  return (
    <div className="tile tilt">
      <span className={`stat-icon ${tone}`}><Icon name={icon} /></span>
      <div><strong>{shown}</strong><span>{label}</span></div>
    </div>
  );
}
