/**
 * Financial Analyzer Agent - API Server
 */
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { analyzeStockHandler } = require('./routes/analyze');
const { priceHistoryHandler } = require('./routes/priceHistory');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'Too many requests', message: 'Please wait before analyzing again' }
});

app.post('/analyze-stock', analyzeLimiter, analyzeStockHandler);
app.get('/price-history', priceHistoryHandler);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Financial Analyzer API running at http://localhost:${PORT}`);
});
