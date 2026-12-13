import Logo from './Logo.jsx';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-art">
        <Logo />
        <h2>Eat it before<br />it expires.</h2>
        <p>Keep track of your kitchen, get reminded in time and waste less food.</p>
        <div className="art-food" aria-hidden="true"><span>🥑</span><span>🥛</span><span>🍞</span><span>🍅</span><span>🥕</span></div>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <div className="auth-logo"><Logo /></div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
