import { useEffect, useState } from 'react';
import { sendWish } from '../services/api.js';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function LegacyWishWall() {
  const [wish, setWish] = useState('');
  const [wishes, setWishes] = useState([]);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/wishes`).then((response) => response.ok ? response.json() : [])
      .then((items) => { if (!cancelled) setWishes(items); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (!wish.trim()) return;
    const value = { text: wish.trim(), guest: 'A friend' };
    setWishes((current) => [value, ...current]); setWish(''); setMessage('');
    try { await sendWish(value); } catch { setMessage('Wish shown here, but the server is unavailable so it was not saved.'); }
  }
  return <div className="roastWishWall">
    <span className="eyebrow">LEAVE A LITTLE LOVE</span><h2>Wish <em>wall</em></h2>
    <form onSubmit={submit}><input aria-label="Birthday wish" maxLength="180" value={wish} onChange={(event) => setWish(event.target.value)} placeholder="Write a birthday wish..." /><button>Send wish</button></form>
    <div className="wishList" aria-live="polite">{wishes.map((item, index) => <div className="wishBubble" key={item._id || index}>{item.text}</div>)}</div>
    <p role="status">{message}</p>
  </div>;
}
