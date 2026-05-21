import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [movies,  setMovies]  = useState([]);
  const [games,   setGames]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getMovies().then(d => setMovies((d.results || []).slice(0, 6))),
      api.getGames().then(d => setGames((d.results || []).slice(0, 6)))
    ]).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: '#14181c', minHeight: '100vh', color: '#fff', fontFamily: "'Inter', sans-serif" }}>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1f2e 0%, #0f1923 50%, #14181c 100%)',
        padding: '5rem 2rem 4rem',
        textAlign: 'center',
        borderBottom: '1px solid #2c3440'
      }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, margin: 0, letterSpacing: '-1px' }}>
          <span style={{ color: '#00c030' }}>Reco</span>Hub
        </h1>
        <p style={{ color: '#9ab', fontSize: '1.2rem', marginTop: '0.75rem', marginBottom: '2rem' }}>
          Descubre, reseña y comparte lo que amas
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/movies" style={heroBtnStyle('#00c030', '#fff')}>🎬 Explorar Películas</Link>
          <Link to="/favorites" style={heroBtnStyle('#2c3440', '#9ab')}>❤️ Mis Favoritos</Link>
          {!user && <Link to="/register" style={heroBtnStyle('#445566', '#fff')}>Crear cuenta</Link>}
        </div>
      </div>

      {/* ── Secciones ────────────────────────────────────────── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 2rem' }}>

        {/* Películas destacadas */}
        <section style={{ marginBottom: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
              🎬 Películas destacadas
            </h2>
            <Link to="/movies" style={{ color: '#00c030', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
              Ver todas →
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', gap: '1rem' }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ ...skeletonStyle, width: 150, height: 225 }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
              {movies.map(movie => (
                <Link key={movie.id} to={`/movie/${movie.id}`} style={{ textDecoration: 'none' }}>
                  <div style={posterCard}>
                    {movie.image ? (
                      <img src={movie.image} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🎬</div>
                    )}
                    <div style={posterOverlay}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3 }}>{movie.title}</p>
                      {movie.rating && <p style={{ margin: '0.2rem 0 0', color: '#00c030', fontSize: '0.8rem' }}>★ {movie.rating}</p>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Videojuegos */}
        <section style={{ marginBottom: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
              🎮 Videojuegos
            </h2>
            <Link to="/games" style={{ color: '#6366f1', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
              Ver todos →
            </Link>
          </div>
          {loading ? (
            <div style={{ display: 'flex', gap: '1rem' }}>
              {[...Array(6)].map((_, i) => <div key={i} style={{ ...skeletonStyle, width: 150, height: 100, borderRadius: 8 }} />)}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
              {games.map(game => (
                <Link key={game.id} to={`/game/${game.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ ...posterCard }}>
                    {game.image
                      ? <img src={game.image} alt={game.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🎮</div>
                    }
                    <div style={posterOverlay}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3 }}>{game.title}</p>
                      {game.genre && <p style={{ margin: '0.2rem 0 0', color: '#9ab', fontSize: '0.75rem' }}>{game.genre}</p>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Stats / accesos rápidos */}
        <section>
          <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.4rem', fontWeight: 700 }}>Accesos rápidos</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              { icon: '🎬', label: 'Películas',    sub: 'Catálogo completo',   to: '/movies',    color: '#00c030' },
              { icon: '🎮', label: 'Videojuegos',  sub: 'Explorar catálogo',   to: '/games',     color: '#6366f1' },
              { icon: '❤️', label: 'Favoritos',    sub: 'Tu lista personal',   to: '/favorites', color: '#ef4444' },
              { icon: '👤', label: user ? `@${user.username}` : 'Mi cuenta', sub: user ? 'Sesión activa' : 'Iniciar sesión', to: user ? '#' : '/login', color: '#f59e0b' },
            ].map(item => (
              <Link key={item.label} to={item.to} style={{ textDecoration: 'none' }}>
                <div style={quickCard}>
                  <span style={{ fontSize: '2rem' }}>{item.icon}</span>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, color: '#fff' }}>{item.label}</p>
                    <p style={{ margin: 0, color: '#9ab', fontSize: '0.85rem' }}>{item.sub}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

const heroBtnStyle = (bg, color) => ({
  background: bg, color, textDecoration: 'none', padding: '0.75rem 1.5rem',
  borderRadius: 8, fontWeight: 700, fontSize: '0.95rem', transition: 'opacity 0.2s'
});

const posterCard = {
  position: 'relative', borderRadius: 8, overflow: 'hidden',
  aspectRatio: '2/3', background: '#2c3440', cursor: 'pointer',
  transition: 'transform 0.2s',
};

const posterOverlay = {
  position: 'absolute', bottom: 0, left: 0, right: 0,
  background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
  padding: '1.5rem 0.5rem 0.5rem', color: '#fff'
};

const skeletonStyle = {
  background: 'linear-gradient(90deg, #2c3440 25%, #3a4550 50%, #2c3440 75%)',
  borderRadius: 8, animation: 'pulse 1.5s infinite'
};

const quickCard = {
  background: '#1e2830', borderRadius: 10, padding: '1.25rem',
  display: 'flex', alignItems: 'center', gap: '1rem',
  border: '1px solid #2c3440', cursor: 'pointer'
};