// Dates are "YYYY-MM-DD" strings, and "today" is always the date in India.
export const SOON_DAYS = 3;

export const todayIST = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

export const addDays = (date, days) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const isValidDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  addDays(value, 0) === value;

export const expiryStatus = (expiryDate, today = todayIST()) => {
  if (expiryDate < today) return 'expired';
  if (expiryDate <= addDays(today, SOON_DAYS)) return 'soon';
  return 'safe';
};
