import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const inputStyle = { padding: '0.5rem', borderRadius: 6, border: '1px solid #2c3440', fontSize: '1rem', background: '#14181c', color: '#fff' };
const btnStyle   = (bg) => ({ background: bg, color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 600 });

export default function GameDetail() {
  const { id }   = useParams();
  const { user } = useAuth();
  const [game,    setGame]    = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avg,     setAvg]     = useState(null);
  const [isFav,   setIsFav]   = useState(false);
  const [form,    setForm]    = useState({ rating: 7, title: '', body: '' });

  useEffect(() => {
    api.getGame(id).then(setGame);
    loadReviews();
    if (user) api.checkFavorite(id).then(d => setIsFav(d.isFavorite));
  }, [id, user]);

  const loadReviews = () => {
    api.getReviews(id).then(d => { setReviews(d.reviews || []); setAvg(d.avg_rating); });
  };

  const toggleFav = async () => {
    if (!user) return alert('Inicia sesión primero');
    try {
      if (isFav) { await api.removeFavorite(id); setIsFav(false); }
      else { await api.addFavorite({ item_id: id, item_title: game?.title, item_image: null }); setIsFav(true); }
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

  if (!game) return <p style={{ padding: '2rem', color: '#9ab' }}>Cargando...</p>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem', background: '#14181c', minHeight: '100vh' }}>
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ width: 200, height: 280, background: '#1e2830', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid #2c3440' }}>
          <span style={{ fontSize: '5rem' }}>🎮</span>
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ color: '#fff', marginBottom: '0.5rem' }}>{game.title}</h1>
          {game.genre    && <p style={{ color: '#9ab' }}><strong style={{ color: '#fff' }}>Género:</strong> {game.genre}</p>}
          {game.platform && <p style={{ color: '#9ab' }}><strong style={{ color: '#fff' }}>Plataforma:</strong> {game.platform}</p>}
          {game.released && <p style={{ color: '#9ab' }}><strong style={{ color: '#fff' }}>Año:</strong> {game.released}</p>}
          {game.status   && (
            <span style={{
              display: 'inline-block', padding: '0.3rem 0.75rem', borderRadius: 6, fontSize: '0.85rem', fontWeight: 700,
              background: game.status === 'Disponible' ? '#14532d' : '#7f1d1d',
              color: game.status === 'Disponible' ? '#86efac' : '#fca5a5'
            }}>
              {game.status}
            </span>
          )}
          {avg && <p style={{ color: '#f59e0b', marginTop: '0.5rem' }}><strong>Rating RecoHub:</strong> ★ {avg}/10 ({reviews.length} reseñas)</p>}
          <button onClick={toggleFav} style={{ ...btnStyle(isFav ? '#ef4444' : '#445566'), marginTop: '1rem' }}>
            {isFav ? '❤️ En favoritos' : '🤍 Agregar a favoritos'}
          </button>
        </div>
      </div>

      <hr style={{ borderColor: '#2c3440' }} />
      <h2 style={{ color: '#fff' }}>Reseñas de la comunidad</h2>

      {user && (
        <form onSubmit={submitReview} style={{ background: '#1e2830', padding: '1.5rem', borderRadius: 10, marginBottom: '1.5rem', border: '1px solid #2c3440' }}>
          <h3 style={{ color: '#fff', marginTop: 0 }}>Deja tu reseña</h3>
          <label style={{ color: '#9ab' }}>Rating (1–10): <input type="number" min={1} max={10} value={form.rating} onChange={e => setForm({...form, rating: Number(e.target.value)})} style={{ ...inputStyle, width: 60, marginLeft: 8 }} /></label>
          <input placeholder="Título (opcional)" value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={{ ...inputStyle, width: '100%', margin: '0.5rem 0', boxSizing: 'border-box' }} />
          <textarea placeholder="Escribe tu opinión..." value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={4} style={{ ...inputStyle, width: '100%', resize: 'vertical', boxSizing: 'border-box' }} />
          <button type="submit" style={{ ...btnStyle('#6366f1'), marginTop: '0.75rem' }}>Publicar reseña</button>
        </form>
      )}

      {reviews.map(r => (
        <div key={r._id} style={{ background: '#1e2830', border: '1px solid #2c3440', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong style={{ color: '#fff' }}>@{r.username}</strong>
            <span style={{ color: '#f59e0b' }}>★ {r.rating}/10</span>
          </div>
          {r.title && <h4 style={{ margin: '0.3rem 0', color: '#fff' }}>{r.title}</h4>}
          <p style={{ color: '#9ab', lineHeight: 1.6 }}>{r.body}</p>
          <small style={{ color: '#445566' }}>{new Date(r.created_at).toLocaleDateString()}</small>
        </div>
      ))}
    </div>
  );
}