const express   = require('express');
const axios     = require('axios');
const swaggerUi = require('swagger-ui-express');

const app  = express();
const PORT = process.env.PORT || 3005;
const EXTERNAL_API_URL = process.env.EXTERNAL_API_URL || 'http://localhost:8000';
const TMDB_KEY = '24f21645c8250718d4749fb5bccd4992';

app.use(express.json());

// ─── Cache de imágenes ────────────────────────────────────────
const imageCache = {};

async function getMovieImage(titulo, anio) {
  const key = `${titulo}-${anio}`;
  if (imageCache[key]) return imageCache[key];
  try {
    const { data } = await axios.get('https://api.themoviedb.org/3/search/movie', {
      params: { api_key: TMDB_KEY, query: titulo, year: anio, language: 'es-MX' }
    });
    const path = data.results?.[0]?.poster_path;
    const img  = path ? `https://image.tmdb.org/t/p/w500${path}` : null;
    imageCache[key] = img;
    return img;
  } catch {
    return null;
  }
}

// ─── Proxy de imagen ─────────────────────────────────────────
// El navegador pide la imagen a nuestro servidor, no a TMDB directamente
app.get('/api/movies/image', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).send('URL requerida');
  try {
    const response = await axios.get(url, { responseType: 'stream' });
    res.setHeader('Content-Type', response.headers['content-type']);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    response.data.pipe(res);
  } catch {
    res.status(502).send('Error al obtener imagen');
  }
});

// ─── Swagger inline ───────────────────────────────────────────
const swaggerDoc = {
  openapi: '3.0.0',
  info: { title: 'Movies Service API', version: '1.0.0', description: 'Proxy adaptador hacia API de Películas - RecoHub' },
  servers: [{ url: 'http://localhost:3005' }],
  paths: {
    '/api/movies/items': {
      get: { tags: ['Movies'], summary: 'Listar todas las películas', responses: { '200': { description: 'Lista de películas' } } }
    },
    '/api/movies/items/{id}': {
      get: { tags: ['Movies'], summary: 'Detalle de una película', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Película normalizada' } } }
    },
    '/api/movies/search': {
      get: { tags: ['Movies'], summary: 'Buscar películas', parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Resultados' } } }
    }
  }
};

// ─── Normalizar ───────────────────────────────────────────────
async function normalize(item) {
  const tmdbImg = await getMovieImage(item.titulo || item.title, item.anio);
  // Servimos la imagen a través de nuestro proxy para evitar bloqueos CORS
  const image = tmdbImg ? `http://localhost/movies/image?url=${encodeURIComponent(tmdbImg)}` : null;
  return {
    id:          item.id       || null,
    title:       item.titulo   || item.title || 'Sin título',
    description: item.resena   || item.description || '',
    image,
    rating:      item.rating   || null,
    genre:       item.genero   || item.genre || '',
    released:    item.anio     ? String(item.anio) : null,
    director:    item.director || null,
    metadata:    item
  };
}

// ─── Swagger ──────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ─── GET /api/movies/items ────────────────────────────────────
app.get('/api/movies/items', async (req, res) => {
  const { genero } = req.query;
  try {
    const url = genero ? `${EXTERNAL_API_URL}/peliculas/genero/${genero}` : `${EXTERNAL_API_URL}/peliculas`;
    const { data } = await axios.get(url);
    const items = await Promise.all(Array.isArray(data) ? data.map(normalize) : []);
    res.json({ total: items.length, results: items });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API de películas', detail: e.message });
  }
});

// ─── GET /api/movies/items/:id ────────────────────────────────
app.get('/api/movies/items/:id', async (req, res) => {
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/peliculas/${req.params.id}`);
    res.json(await normalize(data));
  } catch (e) {
    if (e.response?.status === 404) return res.status(404).json({ error: 'Película no encontrada' });
    res.status(502).json({ error: 'Error al contactar API de películas', detail: e.message });
  }
});

// ─── GET /api/movies/search ───────────────────────────────────
app.get('/api/movies/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Parámetro q requerido' });
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/peliculas`);
    const filtered = Array.isArray(data)
      ? data.filter(p => p.titulo?.toLowerCase().includes(q.toLowerCase()))
      : [];
    const items = await Promise.all(filtered.map(normalize));
    res.json({ query: q, total: items.length, results: items });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API de películas', detail: e.message });
  }
});

// ─── GET /api/movies/health ───────────────────────────────────
app.get('/api/movies/health', (req, res) => {
  res.json({ status: 'ok', service: 'movies-service', externalApi: EXTERNAL_API_URL });
});

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`🎬 Movies Service corriendo en puerto ${PORT}`));