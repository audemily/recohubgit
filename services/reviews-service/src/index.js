// ============================================================
//  REVIEWS SERVICE — services/reviews-service/src/index.js
// ============================================================
const express    = require('express');
const jwt        = require('jsonwebtoken');
const mongoose   = require('mongoose');
const swaggerUi  = require('swagger-ui-express');
const swaggerDoc = require('./swagger.json');
const app  = express();
const PORT = process.env.PORT || 3004;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

app.use(express.json());

// ─── MongoDB ─────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/reviews_db')
  .then(() => console.log('✅ Reviews DB lista'))
  .catch(e => console.error('❌ MongoDB error:', e.message));

const ReviewSchema = new mongoose.Schema({
  item_id:   { type: String, required: true, index: true },
  user_id:   { type: Number, required: true },
  username:  { type: String, required: true },
  rating:    { type: Number, required: true, min: 1, max: 10 },
  title:     { type: String, maxlength: 150 },
  body:      { type: String, required: true, maxlength: 2000 },
  likes:     { type: Number, default: 0 },
  created_at:{ type: Date, default: Date.now },
  updated_at:{ type: Date, default: Date.now }
});

const Review = mongoose.model('Review', ReviewSchema);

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

// GET /api/reviews/:item_id — Reseñas de un ítem
app.get('/api/reviews/:item_id', async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  try {
    const skip  = (page - 1) * limit;
    const total = await Review.countDocuments({ item_id: req.params.item_id });
    const reviews = await Review.find({ item_id: req.params.item_id })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Promedio de rating
    const agg = await Review.aggregate([
      { $match: { item_id: req.params.item_id } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    const avg = agg[0] ? parseFloat(agg[0].avg.toFixed(1)) : null;

    res.json({ total, page: Number(page), avg_rating: avg, reviews });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/reviews/:item_id — Crear reseña
app.post('/api/reviews/:item_id', verifyToken, async (req, res) => {
  const { rating, title, body } = req.body;
  if (!rating || !body) return res.status(400).json({ error: 'rating y body son requeridos' });
  try {
    // Un usuario solo puede tener una reseña por ítem
    const exists = await Review.findOne({ item_id: req.params.item_id, user_id: req.user.id });
    if (exists) return res.status(409).json({ error: 'Ya tienes una reseña para este ítem' });

    const review = await Review.create({
      item_id:  req.params.item_id,
      user_id:  req.user.id,
      username: req.user.username,
      rating, title, body
    });
    res.status(201).json({ message: 'Reseña creada', review });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/reviews/:review_id — Editar reseña
app.put('/api/reviews/:review_id', verifyToken, async (req, res) => {
  const { rating, title, body } = req.body;
  try {
    const review = await Review.findById(req.params.review_id);
    if (!review) return res.status(404).json({ error: 'Reseña no encontrada' });
    if (review.user_id !== req.user.id) return res.status(403).json({ error: 'No autorizado' });

    if (rating) review.rating = rating;
    if (title)  review.title  = title;
    if (body)   review.body   = body;
    review.updated_at = new Date();
    await review.save();
    res.json({ message: 'Reseña actualizada', review });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/reviews/:review_id — Eliminar reseña
app.delete('/api/reviews/:review_id', verifyToken, async (req, res) => {
  try {
    const review = await Review.findById(req.params.review_id);
    if (!review) return res.status(404).json({ error: 'Reseña no encontrada' });
    if (review.user_id !== req.user.id) return res.status(403).json({ error: 'No autorizado' });
    await review.deleteOne();
    res.json({ message: 'Reseña eliminada' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/reviews/:review_id/like — Dar like
app.post('/api/reviews/:review_id/like', verifyToken, async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.review_id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!review) return res.status(404).json({ error: 'Reseña no encontrada' });
    res.json({ likes: review.likes });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── Start ───────────────────────────────────────────────────
app.listen(PORT, () => console.log(`⭐ Reviews Service corriendo en puerto ${PORT}`));

