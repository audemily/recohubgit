// ============================================================
//  CATALOG SERVICE — services/catalog-service/src/index.js
//  Proxy/Adaptador hacia API externa (videojuegos u otro tema)
// ============================================================
const express    = require('express');
const axios      = require('axios');
const swaggerUi  = require('swagger-ui-express');
const swaggerDoc = require('./swagger.json');

const app  = express();
const PORT = process.env.PORT || 3002;

const EXTERNAL_API_URL = process.env.EXTERNAL_API_URL || 'https://api.rawg.io/api';
const EXTERNAL_API_KEY = process.env.EXTERNAL_API_KEY || '';

app.use(express.json());

// ─── Swagger ─────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ─── Adaptador genérico ───────────────────────────────────────
// Normaliza la respuesta de cualquier API externa al formato RecoHub:
// { id, title, description, image, rating, metadata }
function normalize(item) {
  return {
    id:          item.id          || item._id        || null,
    title:       item.name        || item.title      || 'Sin título',
    description: item.description || item.summary    || '',
    image:       item.background_image || item.image || item.cover || null,
    rating:      item.rating      || item.score      || null,
    genre:       item.genres      ? item.genres.map(g => g.name || g).join(', ') : (item.genre || ''),
    released:    item.released    || item.year       || null,
    metadata:    item  // objeto original completo por si se necesita
  };
}

// ─── GET /api/catalog/items — Listar ítems ───────────────────
app.get('/api/catalog/items', async (req, res) => {
  const { page = 1, page_size = 20, search } = req.query;
  try {
    const params = { key: EXTERNAL_API_KEY, page, page_size };
    if (search) params.search = search;
    const { data } = await axios.get(`${EXTERNAL_API_URL}/games`, { params });
    const items = (data.results || data.items || data.data || []).map(normalize);
    res.json({
      total:   data.count || items.length,
      page:    Number(page),
      results: items
    });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API externa', detail: e.message });
  }
});

// ─── GET /api/catalog/items/:id — Detalle ────────────────────
app.get('/api/catalog/items/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/games/${id}`, {
      params: { key: EXTERNAL_API_KEY }
    });
    res.json(normalize(data));
  } catch (e) {
    if (e.response?.status === 404) return res.status(404).json({ error: 'Ítem no encontrado' });
    res.status(502).json({ error: 'Error al contactar API externa', detail: e.message });
  }
});

// ─── GET /api/catalog/search — Búsqueda ──────────────────────
app.get('/api/catalog/search', async (req, res) => {
  const { q, page = 1 } = req.query;
  if (!q) return res.status(400).json({ error: 'Parámetro q requerido' });
  try {
    const { data } = await axios.get(`${EXTERNAL_API_URL}/games`, {
      params: { key: EXTERNAL_API_KEY, search: q, page }
    });
    const items = (data.results || data.items || data.data || []).map(normalize);
    res.json({ query: q, total: data.count || items.length, results: items });
  } catch (e) {
    res.status(502).json({ error: 'Error al contactar API externa', detail: e.message });
  }
});

// ─── GET /api/catalog/health ─────────────────────────────────
app.get('/api/catalog/health', (req, res) => {
  res.json({ status: 'ok', service: 'catalog-service', externalApi: EXTERNAL_API_URL });
});

// ─── Start ───────────────────────────────────────────────────
app.listen(PORT, () => console.log(`📚 Catalog Service corriendo en puerto ${PORT}`));
