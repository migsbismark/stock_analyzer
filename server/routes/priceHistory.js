/**
 * GET /price-history/:ticker - Fetch 1-year price history for chart
 */
const { yahooFinanceChartData } = require('../tools/yahooFinance');

const TICKER_REGEX = /^[A-Za-z]{1,5}$/;

async function priceHistoryHandler(req, res) {
  const ticker = (req.params?.ticker || req.query?.ticker || '').toUpperCase();

  if (!ticker || !TICKER_REGEX.test(ticker)) {
    return res.status(400).json({ error: 'Invalid ticker' });
  }

  try {
    const priceHistory = await yahooFinanceChartData(ticker);
    res.json({ ticker, priceHistory });
  } catch (error) {
    console.error('[API] price-history error:', error);
    res.status(500).json({ error: 'Failed to fetch price history' });
  }
}

module.exports = { priceHistoryHandler };
