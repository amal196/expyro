export const EMOJI = {
  Fruits: '🍎', Vegetables: '🥗', Dairy: '🥛', 'Meat & Seafood': '🍖', Bakery: '🍞',
  Beverages: '🧃', Snacks: '🍪', 'Grains & Cereals': '🌾', Others: '🛒',
};

// Picture chosen from the product name (English or Manglish), else from the category.
const NAMES = [
  ['🥔', 'potato|urulakizhangu|urulakkizhangu|chips'], ['🐟', 'fish|meen|sardine|mathi|tuna|salmon'],
  ['🦐', 'prawn|shrimp|chemmeen'], ['🥚', 'egg|eggs|mutta'], ['🍗', 'chicken|kozhi'], ['🥩', 'beef|mutton|meat|pork'],
  ['🥛', 'milk|paal'], ['🧀', 'cheese|paneer'], ['🧈', 'butter|ghee'], ['🍦', 'ice ?cream'], ['🥣', 'curd|yogurt|yoghurt|thairu'],
  ['🍅', 'tomato|tomatoes|thakkali'], ['🧅', 'onion|onions|ulli|savala'], ['🧄', 'garlic|veluthulli'], ['🥕', 'carrot|carrots'],
  ['🌶️', 'chilli|chili|mulaku'], ['🫑', 'capsicum'], ['🥒', 'cucumber|vellarikka'], ['🍆', 'brinjal|eggplant|vazhuthana'],
  ['🥬', 'cabbage|spinach|lettuce|cheera'], ['🥦', 'broccoli|cauliflower'], ['🌽', 'corn'], ['🫚', 'ginger|inji'], ['🍄', 'mushroom|mushrooms'],
  ['🍎', 'apple|apples'], ['🍌', 'banana|bananas|pazham'], ['🍊', 'orange|oranges'], ['🥭', 'mango|mangoes|manga'],
  ['🍇', 'grape|grapes'], ['🍉', 'watermelon'], ['🍍', 'pineapple'], ['🍋', 'lemon|lime|naranga'], ['🥥', 'coconut|thenga'],
  ['🍚', 'rice|ari'], ['🫓', 'chapati|chappathi|roti|wheat|atta'], ['🍝', 'pasta|noodles'], ['🍞', 'bread'],
  ['🍰', 'cake'], ['🍪', 'biscuit|biscuits|cookie|cookies'], ['🍫', 'chocolate'], ['☕', 'coffee|tea'], ['🧃', 'juice'], ['💧', 'water'],
  ['🍯', 'honey|jam'], ['🫙', 'pickle|sauce|achar'],
].map(([emoji, words]) => [emoji, new RegExp(`\\b(${words})\\b`, 'i')]);

export const emojiFor = ({ name, category }) => NAMES.find(([, re]) => re.test(name))?.[0] || EMOJI[category];

export const showDate = (d) => d.split('-').reverse().join('/');

export const timeLeft = (date) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
  if (days < 0) return 'Expired';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `${days} days left`;
};
