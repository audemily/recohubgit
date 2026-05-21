// ============================================================
//  FAVORITES SERVICE — services/favorites-service/src/index.js
// ============================================================
const express    = require('express');
const jwt        = require('jsonwebtoken');
const { Pool }   = require('pg');
const swaggerUi  = require('swagger-ui-express');
const swaggerDoc = require('./swagger.json');

const app  = express();
const PORT = process.env.PORT || 3003;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

app.use(express.json());

// ─── PostgreSQL ──────────────────────────────────────────────
const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASS,
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS favorites (
      id         SERIAL PRIMARY KEY,
      user_id    INTEGER NOT NULL,
      item_id    VARCHAR(100) NOT NULL,
      item_title VARCHAR(255),
      item_image VARCHAR(500),
      added_at   TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, item_id)
    )
  `);
  console.log('✅ Favorites DB lista');
}

// ─── Swagger ─────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ─── Middleware JWT ───────────────────────────────────────────
function verifyToken(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ error: 'Token requerido' });
  const token = auth.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Token inválido' });
  }
}

// ─── ROUTES ──────────────────────────────────────────────────

// GET /api/favorites — Obtener favoritos del usuario
app.get('/api/favorites', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM favorites WHERE user_id=$1 ORDER BY added_at DESC',
      [req.user.id]
    );
    res.json({ favorites: result.rows, total: result.rowCount });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/favorites — Agregar favorito
app.post('/api/favorites', verifyToken, async (req, res) => {
  const { item_id, item_title, item_image } = req.body;
  if (!item_id) return res.status(400).json({ error: 'item_id es requerido' });
  try {
    const result = await pool.query(
      `INSERT INTO favorites (user_id, item_id, item_title, item_image)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, item_id) DO NOTHING
       RETURNING *`,
      [req.user.id, item_id, item_title, item_image]
    );
    if (!result.rows[0]) return res.status(409).json({ error: 'Ya está en favoritos' });
    res.status(201).json({ message: 'Agregado a favoritos', favorite: result.rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/favorites/:item_id — Eliminar favorito
app.delete('/api/favorites/:item_id', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM favorites WHERE user_id=$1 AND item_id=$2 RETURNING *',
      [req.user.id, req.params.item_id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Favorito no encontrado' });
    res.json({ message: 'Eliminado de favoritos' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/favorites/check/:item_id — Verificar si es favorito
app.get('/api/favorites/check/:item_id', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id FROM favorites WHERE user_id=$1 AND item_id=$2',
      [req.user.id, req.params.item_id]
    );
    res.json({ isFavorite: result.rowCount > 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── Start ───────────────────────────────────────────────────
initDB().then(() => {
  app.listen(PORT, () => console.log(`❤️  Favorites Service corriendo en puerto ${PORT}`));
});