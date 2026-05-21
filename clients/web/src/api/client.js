const BASE = 'http://localhost:80';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error de red');
  return data;
}

export const api = {
  // Auth
  register:       (body) => request('/api/auth/register',         { method: 'POST', body: JSON.stringify(body) }),
  login:          (body) => request('/api/auth/login',            { method: 'POST', body: JSON.stringify(body) }),
  me:             ()     => request('/api/auth/me'),

  // Catalog
  getItems:       (p=1, q='') => request(`/api/catalog/items?page=${p}&page_size=20${q ? `&search=${q}` : ''}`),
  getItem:        (id)        => request(`/api/catalog/items/${id}`),
  searchItems:    (q)         => request(`/api/catalog/search?q=${q}`),

  // Favorites
  getFavorites:   ()     => request('/api/favorites'),
  addFavorite:    (body) => request('/api/favorites',             { method: 'POST', body: JSON.stringify(body) }),
  removeFavorite: (id)   => request(`/api/favorites/${id}`,       { method: 'DELETE' }),
  checkFavorite:  (id)   => request(`/api/favorites/check/${id}`),

  // Reviews
  getReviews:     (id, p=1)  => request(`/api/reviews/${id}?page=${p}`),
  addReview:      (id, body) => request(`/api/reviews/${id}`,     { method: 'POST', body: JSON.stringify(body) }),
  deleteReview:   (rid)      => request(`/api/reviews/${rid}`,    { method: 'DELETE' }),
  likeReview:     (rid)      => request(`/api/reviews/${rid}/like`,{ method: 'POST' }),
  // Movies
  getMovies:        ()         => request('/api/movies/items'),
  getMovie:         (id)       => request(`/api/movies/items/${id}`),
  searchMovies:     (q)        => request(`/api/movies/search?q=${q}`),
  getMoviesByGenre: (g)        => request(`/api/movies/genero/${g}`),
  // Games
  getGames:       ()         => request('/api/games/items'),
  getGame:        (id)       => request(`/api/games/items/${id}`),
  searchGames:    (q)        => request(`/api/games/search?q=${q}`),
};