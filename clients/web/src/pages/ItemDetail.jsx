// ── src/pages/ItemDetail.jsx ─────────────────────────────────
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ItemDetail() {
  const { id }            = useParams();
  const { user }          = useAuth();
  const [item, setItem]   = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvg]   = useState(null);
  const [isFav, setIsFav]     = useState(false);
  const [form, setForm]       = useState({ rating: 7, title: '', body: '' });

  useEffect(() => {
    api.getItem(id).then(setItem);
    loadReviews();
    if (user) api.checkFavorite(id).then(d => setIsFav(d.isFavorite));
  }, [id, user]);

  const loadReviews = () => {
    api.getReviews(id).then(d => { setReviews(d.reviews); setAvg(d.avg_rating); });
  };

  const toggleFav = async () => {
    if (!user) return alert('Inicia sesión primero');
    try {
      if (isFav) { await api.removeFavorite(id); setIsFav(false); }
      else        { await api.addFavorite({ item_id: id, item_title: item?.title, item_image: item?.image }); setIsFav(true); }
    } catch(e) { alert(e.message); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return alert('Inicia sesión para reseñar');
    try {
      await api.addReview(id, form);
      setForm({ rating: 7, title: '', body: '' });
      loadReviews();
    } catch(e) { alert(e.message); }
  };

  if (!item) return <p style={{ padding:'2rem' }}>Cargando...</p>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {item.image && <img src={item.image} alt={item.title} style={{ width: 280, borderRadius: 12, objectFit: 'cover' }} />}
        <div style={{ flex: 1 }}>
          <h1>{item.title}</h1>
          {item.genre   && <p><strong>Género:</strong> {item.genre}</p>}
          {item.released && <p><strong>Lanzamiento:</strong> {item.released}</p>}
          {item.rating   && <p><strong>Rating externo:</strong> ★ {item.rating}</p>}
          {avgRating     && <p style={{ color: '#f59e0b' }}><strong>Rating RecoHub:</strong> ★ {avgRating}/10 ({reviews.length} reseñas)</p>}
          <p style={{ color: '#555', lineHeight: 1.6 }}>{item.description?.slice(0, 400)}{item.description?.length > 400 ? '...' : ''}</p>
          <button onClick={toggleFav} style={{ ...btnStyle(isFav ? '#ef4444' : '#94a3b8'), marginTop: '1rem' }}>
            {isFav ? '❤️ En favoritos' : '🤍 Agregar a favoritos'}
          </button>
        </div>
      </div>

      <hr />
      <h2>Reseñas de la comunidad</h2>

      {user && (
        <form onSubmit={submitReview} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, marginBottom: '1.5rem' }}>
          <h3>Deja tu reseña</h3>
          <label>Rating (1–10): <input type="number" min={1} max={10} value={form.rating} onChange={e => setForm({...form, rating: Number(e.target.value)})} style={inputStyle} /></label>
          <input placeholder="Título (opcional)" value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={{ ...inputStyle, width: '100%', margin: '0.5rem 0' }} />
          <textarea placeholder="Escribe tu opinión..." value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={4} style={{ ...inputStyle, width: '100%', resize: 'vertical' }} />
          <button type="submit" style={{ ...btnStyle('#6366f1'), marginTop: '0.75rem' }}>Publicar reseña</button>
        </form>
      )}

      {reviews.map(r => (
        <div key={r._id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>@{r.username}</strong>
            <span style={{ color: '#f59e0b' }}>★ {r.rating}/10</span>
          </div>
          {r.title && <h4 style={{ margin: '0.3rem 0' }}>{r.title}</h4>}
          <p style={{ color: '#555', lineHeight: 1.6 }}>{r.body}</p>
          <small style={{ color: '#94a3b8' }}>{new Date(r.created_at).toLocaleDateString()}</small>
        </div>
      ))}
    </div>
  );
}

const inputStyle = { padding: '0.5rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '1rem' };
const btnStyle   = (bg) => ({ background: bg, color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 600 });
