import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const cardStyle = { background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' };
const btnStyle  = (bg) => ({ background: bg, color: '#fff', border: 'none', borderRadius: 6, padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 600 });

export default function Movies() {
  const { user } = useAuth();
  const [movies,  setMovies]  = useState([]);
  const [query,   setQuery]   = useState('');
  const [genero,  setGenero]  = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q = '', g = '') => {
    setLoading(true);
    try {
      let data;
      if (g)      data = await api.getMoviesByGenre(g);
      else if (q) data = await api.searchMovies(q);
      else        data = await api.getMovies();
      setMovies(data.results || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(query, genero);
  };

  const addFav = async (movie) => {
    if (!user) return alert('Inicia sesión para guardar favoritos');
    try {
      await api.addFavorite({ item_id: String(movie.id), item_title: movie.title, item_image: movie.image });
      alert('Agregado a favoritos ❤️');
    } catch(e) { alert(e.message); }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎬 Películas</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar por título..."
          style={{ flex: 1, minWidth: 200, padding: '0.6rem 1rem', borderRadius: 8, border: '1px solid #ccc', fontSize: '1rem' }}
        />
        <select
          value={genero}
          onChange={e => setGenero(e.target.value)}
          style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '1px solid #ccc', fontSize: '1rem' }}
        >
          <option value="">Todos los géneros</option>
          <option value="Acción">Acción</option>
          <option value="Drama">Drama</option>
          <option value="Ciencia Ficción">Ciencia Ficción</option>
        </select>
        <button type="submit" style={btnStyle('#e11d48')}>Buscar</button>
        <button type="button" onClick={() => { setQuery(''); setGenero(''); load(); }} style={btnStyle('#94a3b8')}>Limpiar</button>
      </form>

      {loading ? <p>Cargando...</p> : (
        <>
          {movies.length === 0 ? <p>No se encontraron películas.</p> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: '1.5rem' }}>
              {movies.map(movie => (
                <div key={movie.id} style={cardStyle}>
                  <div style={{ height: 200, overflow: 'hidden', background: '#2c3440' }}>
                    {movie.image
                      ? <img src={movie.image} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🎬</div>
                    }
                  </div>
                  <div style={{ padding: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.95rem', marginBottom: '0.3rem' }}>{movie.title}</h3>
                    {movie.released && <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>📅 {movie.released}</p>}
                    {movie.genre    && <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>🏷️ {movie.genre}</p>}
                    {movie.director && <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>🎥 {movie.director}</p>}
                    {movie.rating   && <p style={{ margin: 0, color: '#f59e0b', fontSize: '0.85rem' }}>★ {movie.rating}/10</p>}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                      <Link to={`/movie/${movie.id}`} style={{ ...btnStyle('#e11d48'), fontSize: '0.8rem', textDecoration: 'none', padding: '0.3rem 0.7rem' }}>Ver más</Link>
                      <button onClick={() => addFav(movie)} style={{ ...btnStyle('#ef4444'), fontSize: '0.8rem', padding: '0.3rem 0.7rem' }}>❤️</button>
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