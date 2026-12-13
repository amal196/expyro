import { useState } from 'react';
import { errorText } from '../api/client.js';

const CATEGORIES = ['Fruits', 'Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Beverages', 'Snacks', 'Grains & Cereals', 'Others'];
const UNITS = ['Pieces', 'Kg', 'Grams', 'Litres', 'Millilitres', 'Packets'];
export { CATEGORIES };

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

export default function ProductForm({ product, onSave, onCancel }) {
  const [form, setForm] = useState(
    product || { name: '', category: 'Others', quantity: 1, unit: 'Pieces', purchaseDate: today(), expiryDate: '', notes: '' }
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{product ? 'Edit product' : 'Add product'}</h2>
      {error && <p className="message error">{error}</p>}
      <label>Name<input name="name" value={form.name} onChange={set} required maxLength="80" /></label>
      <label>Category
        <select name="category" value={form.category} onChange={set}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label>Quantity<input name="quantity" type="number" min="0.01" step="any" value={form.quantity} onChange={set} required /></label>
      <label>Unit
        <select name="unit" value={form.unit} onChange={set}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
      </label>
      <label>Purchase date<input name="purchaseDate" type="date" max={today()} value={form.purchaseDate} onChange={set} required /></label>
      <label>Expiry date<input name="expiryDate" type="date" min={form.purchaseDate} value={form.expiryDate} onChange={set} required /></label>
      <label>Notes<input name="notes" value={form.notes} onChange={set} maxLength="300" /></label>
      <div className="actions">
        <button className="btn primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
