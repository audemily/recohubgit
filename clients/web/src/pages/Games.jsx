import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const btnStyle = (bg) => ({ background: bg, color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 600 });

export default function Games() {
  const { user } = useAuth();
  const [games,   setGames]   = useState([]);
  const [query,   setQuery]   = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q = '') => {
    setLoading(true);
    try {
      const d = q ? await api.searchGames(q) : await api.getGames();
      setGames(d.results || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(query);
  };

  const addFav = async (game) => {
    if (!user) return alert('Inicia sesión para guardar favoritos');
    try {
      await api.addFavorite({ item_id: String(game.id), item_title: game.title, item_image: game.image });
      alert('Agregado a favoritos ❤️');
    } catch(e) { alert(e.message); }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto', background: '#14181c', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#fff' }}>🎮 Videojuegos</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar videojuego..."
          style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: 8, border: '1px solid #2c3440', fontSize: '1rem', background: '#1e2830', color: '#fff' }}
        />
        <button type="submit" style={btnStyle('#6366f1')}>Buscar</button>
        <button type="button" onClick={() => { setQuery(''); load(); }} style={btnStyle('#445566')}>Limpiar</button>
      </form>

      {loading ? <p style={{ color: '#9ab' }}>Cargando...</p> : (
        <>
          {games.length === 0 ? <p style={{ color: '#9ab' }}>No se encontraron videojuegos.</p> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: '1.5rem' }}>
              {games.map(game => (
                <div key={game.id} style={{ background: '#1e2830', borderRadius: 10, overflow: 'hidden', border: '1px solid #2c3440' }}>
                  <div style={{ height: 160, overflow: 'hidden', background: '#0f1923' }}>
                    {game.image
                      ? <img src={game.image} alt={game.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '4rem' }}>🎮</span></div>
                    }
                  </div>
                  <div style={{ padding: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.95rem', marginBottom: '0.4rem', color: '#fff' }}>{game.title}</h3>
                    {game.genre    && <p style={{ margin: 0, color: '#9ab', fontSize: '0.8rem' }}>🏷️ {game.genre}</p>}
                    {game.platform && <p style={{ margin: 0, color: '#9ab', fontSize: '0.8rem' }}>🖥️ {game.platform}</p>}
                    {game.released && <p style={{ margin: 0, color: '#9ab', fontSize: '0.8rem' }}>📅 {game.released}</p>}
                    {game.description && (
                      <span style={{
                        display: 'inline-block', marginTop: '0.4rem',
                        padding: '0.2rem 0.5rem', borderRadius: 4, fontSize: '0.75rem',
                        background: game.description === 'Disponible' ? '#14532d' : '#7f1d1d',
                        color: game.description === 'Disponible' ? '#86efac' : '#fca5a5'
                      }}>
                        {game.description}
                      </span>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                      <Link to={`/game/${game.id}`} style={{ ...btnStyle('#6366f1'), fontSize: '0.8rem', textDecoration: 'none', padding: '0.3rem 0.7rem' }}>Ver más</Link>
                      <button onClick={() => addFav(game)} style={{ ...btnStyle('#ef4444'), fontSize: '0.8rem', padding: '0.3rem 0.7rem' }}>❤️</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}