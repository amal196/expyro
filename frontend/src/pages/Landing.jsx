import { Link } from 'react-router-dom';

const FEATURES = [
  ['Track expiry dates', 'Add your groceries and see what is safe, expiring soon or expired.'],
  ['Get in-app alerts', 'Alerts appear for food expiring within 3 days when you open the app.'],
  ['See your waste', 'Mark food as consumed or discarded and see what you throw away most.'],
];

export default function Landing() {
  return (
    <main className="landing">
      <h1>Expyro</h1>
      <p>Know what is in your kitchen before it goes bad.</p>
      <div className="actions">
        <Link className="button primary" to="/register">Get started</Link>
        <Link className="button" to="/login">Log in</Link>
      </div>
      <div className="grid">
        {FEATURES.map(([title, text]) => (
          <div className="card" key={title}><h3>{title}</h3><p>{text}</p></div>
        ))}
      </div>
    </main>
  );
}
