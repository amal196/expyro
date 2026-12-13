import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

const FEATURES = [
  ['📅', 'Track expiry dates', 'Add your groceries and see what is safe, expiring soon or expired.'],
  ['🔔', 'Get in-app alerts', 'Open the app and see what expires within 3 days.'],
  ['♻️', 'See your waste', 'Mark food as consumed or discarded and see what you throw away most.'],
];

export default function Landing() {
  return (
    <div className="landing">
      <header>
        <Logo />
        <Link className="btn" to="/login">Log in</Link>
      </header>
      <section className="landing-hero">
        <div>
          <span className="pill">Smart food inventory</span>
          <h1>Stop throwing away <em>good food</em>.</h1>
          <p>Expyro remembers every expiry date in your kitchen, so you do not have to.</p>
          <Link className="btn primary big" to="/register">Get started free</Link>
        </div>
        <div className="plate" aria-hidden="true"><span>🥑</span><span>🥛</span><span>🍞</span><span>🍎</span><span>🥕</span><span>🧀</span></div>
      </section>
      <section className="features">
        {FEATURES.map(([icon, title, text]) => (
          <div className="card" key={title}><span className="food">{icon}</span><h3>{title}</h3><p className="muted">{text}</p></div>
        ))}
      </section>
    </div>
  );
}
