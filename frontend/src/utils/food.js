export const EMOJI = {
  Fruits: '🍎', Vegetables: '🥦', Dairy: '🥛', 'Meat & Seafood': '🍗', Bakery: '🍞',
  Beverages: '🧃', Snacks: '🍪', 'Grains & Cereals': '🌾', Others: '🛒',
};

export const showDate = (d) => d.split('-').reverse().join('/');

export const timeLeft = (date) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
  if (days < 0) return 'Expired';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `${days} days left`;
};
