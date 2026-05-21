const express   = require('express');
const axios     = require('axios');
const swaggerUi = require('swagger-ui-express');

const app  = express();
const PORT = process.env.PORT || 3006;
const EXTERNAL_API_URL = process.env.EXTERNAL_API_URL || 'http://localhost:5000';
const RAWG_KEY = '5ab3509c3697426bb831abe22679de3a';

app.use(express.json());

// ─── Cache de imágenes ────────────────────────────────────────
const imageCache = {};

async function getGameImage(nombre) {
  if (imageCache[nombre]) return imageCache[nombre];
  try {
    const { data } = await axios.get('https://api.rawg.io/api/games', {
      params: { key: RAWG_KEY, search: nombre, page_size: 1 }
    });
    const img = data.results?.[0]?.background_image || null;
    imageCache[nombre] = img;
    return img;
  } catch {
    return null;
  }
}

// ─── Swagger inline ───────────────────────────────────────────
const swaggerDoc = {
  openapi: '3.0.0',
  info: { title: 'Games Service API', version: '1.0.0', description: 'Proxy adaptador hacia API de Videojuegos - RecoHub' },
  servers: [{ url: 'http://localhost:3006' }],
  paths: {
    '/api/games/items': {
      get: {
        tags: ['Games'],
        summary: 'Listar todos los videojuegos',
        responses: { '200': { description: 'Lista de videojuegos normalizados' } }
      }
    },
    '/api/games/items/{id}': {
      get: {
        tags: ['Games'],
        summary: 'Detalle de un videojuego',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Videojuego normalizado' }, '404': { description: 'No encontrado' } }
      }
    },
    '/api/games/search': {
      get: {
        tags: ['Games'],
        summary: 'Buscar videojuegos por nombre',
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Resultados de búsqueda' } }
      }
    }
  }
};

// ─── Normalizar ───────────────────────────────────────────────
async function normalize(item) {
  const image = item.imagen || await getGameImage(item.nombre);
  return {
    id:          item.clave      || null,
    title:       item.nombre     || 'Sin título',
    description: item.estatus    || '',
    image,
    rating:      null,
    genre:       item.genero     || '',
    released:    item.anio       ? String(item.anio) : null,
    platform:    item.plataforma || null,
    status:      item.estatus    || null,
    metadata:    item
  };
}

// ─── Swagger ──────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ─── GET /api/games/items ─────────────────────────────────────
app.get('/api/games/items', async (req, res) => {
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/videojuegos`);
    const items = await Promise.all(Array.isArray(data) ? data.map(normalize) : []);
    res.json({ total: items.length, results: items });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API de videojuegos', detail: e.message });
  }
});

// ─── GET /api/games/items/:id ─────────────────────────────────
app.get('/api/games/items/:id', async (req, res) => {
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/videojuego/${req.params.id}`);
    res.json(await normalize(data));
  } catch (e) {
    if (e.response?.status === 404) return res.status(404).json({ error: 'Videojuego no encontrado' });
    res.status(502).json({ error: 'Error al contactar API de videojuegos', detail: e.message });
  }
});

// ─── GET /api/games/search ────────────────────────────────────
app.get('/api/games/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Parámetro q requerido' });
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/videojuegos`);
    const filtered = Array.isArray(data)
      ? data.filter(j => j.nombre?.toLowerCase().includes(q.toLowerCase()))
      : [];
    const items = await Promise.all(filtered.map(normalize));
    res.json({ query: q, total: items.length, results: items });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API de videojuegos', detail: e.message });
  }
});

// ─── GET /api/games/health ────────────────────────────────────
app.get('/api/games/health', (req, res) => {
  res.json({ status: 'ok', service: 'games-service', externalApi: EXTERNAL_API_URL });
});

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`🎮 Games Service corriendo en puerto ${PORT}`));