import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home        from './pages/Home';
import Login       from './pages/Login';
import Register    from './pages/Register';
import ItemDetail  from './pages/ItemDetail';
import Favorites   from './pages/Favorites';
import Movies      from './pages/Movies';
import MovieDetail from './pages/MovieDetail';
import Games       from './pages/Games';
import GameDetail  from './pages/GameDetail';

const navLink = { color: '#9ab', textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem' };

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav style={{ background: '#14181c', borderBottom: '1px solid #2c3440', padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', fontFamily: "'Inter', sans-serif" }}>
      <Link to="/" style={{ color: '#00c030', fontWeight: 900, fontSize: '1.3rem', textDecoration: 'none', letterSpacing: '-0.5px' }}>RecoHub</Link>
      <Link to="/movies" style={navLink}>🎬 Películas</Link>
      <Link to="/games"  style={navLink}>🎮 Videojuegos</Link>
      <Link to="/favorites" style={navLink}>❤️ Favoritos</Link>
      <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {user ? (
          <>
            <span style={{ color: '#9ab', fontSize: '0.9rem' }}>@{user.username}</span>
            <button onClick={logout} style={{ background: '#2c3440', color: '#9ab', border: '1px solid #445566', borderRadius: 6, padding: '0.4rem 1rem', cursor: 'pointer', fontWeight: 600 }}>
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={navLink}>Entrar</Link>
            <Link to="/register" style={{ background: '#00c030', color: '#fff', padding: '0.4rem 1rem', borderRadius: 6, textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem' }}>
              Registro
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/item/:id"   element={<ItemDetail />} />
          <Route path="/favorites"  element={<PrivateRoute><Favorites /></PrivateRoute>} />
          <Route path="/movies"     element={<Movies />} />
          <Route path="/movie/:id"  element={<MovieDetail />} />
          <Route path="/games"      element={<Games />} />
          <Route path="/game/:id"   element={<GameDetail />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}