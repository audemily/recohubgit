
// ── src/pages/Favorites.jsx ──────────────────────────────────
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Link } from 'react-router-dom';

export default function Favorites() {
  const [favs, setFavs] = useState([]);

  useEffect(() => {
    api.getFavorites().then(d => setFavs(d.favorites)).catch(() => {});
  }, []);

  const remove = async (id) => {
    await api.removeFavorite(id);
    setFavs(f => f.filter(x => x.item_id !== id));
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
      <h1>❤️ Mis Favoritos</h1>
      {favs.length === 0 ? <p>No tienes favoritos aún.</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: '1rem' }}>
          {favs.map(f => (
            <div key={f.id} style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
              {f.item_image && <img src={f.item_image} alt={f.item_title} style={{ width:'100%', height: 120, objectFit:'cover' }} />}
              <div style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: 0 }}>{f.item_title}</h4>
                <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.5rem' }}>
                  <Link to={`/item/${f.item_id}`} style={{ color:'#6366f1', fontSize:'0.85rem' }}>Ver más</Link>
                  <button onClick={() => remove(f.item_id)} style={{ background:'none', border:'none', color:'#ef4444', cursor:'pointer', fontSize:'0.85rem' }}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
