export default function Ring({ value, label }) {
  const r = 52;
  const length = 2 * Math.PI * r;
  return (
    <div className="ring">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle cx="64" cy="64" r={r} className="ring-track" />
        {value > 0 && <circle cx="64" cy="64" r={r} className="ring-value" strokeDasharray={`${(value / 100) * length} ${length}`} />}
      </svg>
      <div><strong>{value === null ? '-' : `${value}%`}</strong><span>{label}</span></div>
    </div>
  );
}
