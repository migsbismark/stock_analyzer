/**
 * POST /analyze-stock - Stock analysis API route
 */
const { orchestrate } = require('../orchestrator');

const TICKER_REGEX = /^[A-Za-z]{1,5}$/;

function validateTicker(ticker) {
  if (!ticker || typeof ticker !== 'string') return false;
  const t = ticker.trim().toUpperCase();
  return TICKER_REGEX.test(t) && t.length >= 1;
}

async function analyzeStockHandler(req, res) {
  const ticker = req.body?.ticker?.trim();

  if (!validateTicker(ticker)) {
    return res.status(400).json({
      error: 'Invalid ticker',
      message: 'Provide a valid stock ticker (1-5 letters), e.g. AAPL'
    });
  }

  const symbol = ticker.toUpperCase();

  try {
    const result = await orchestrate(symbol);
    res.json({
      reportMarkdown: result.reportMarkdown,
      score: result.score,
      sources: result.sources || [],
      priceHistory: result.priceHistory || [],
      ticker: symbol
    });
  } catch (error) {
    console.error('[API] analyze-stock error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message || 'Could not complete stock analysis'
    });
  }
}

module.exports = { analyzeStockHandler, validateTicker };
