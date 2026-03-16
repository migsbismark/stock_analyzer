/**
 * Yahoo Finance Tool - MCP-style tool for retrieving structured stock data
 */
const YahooFinance = require('yahoo-finance2').default;

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

/**
 * Fetch stock data from Yahoo Finance
 * @param {string} ticker - Stock ticker symbol
 * @returns {Promise<object>} Normalized financial data
 */
async function yahooFinanceStockData(ticker) {
  const symbol = ticker.toUpperCase();

  try {
    const [quote, quoteSummary] = await Promise.all([
      yahooFinance.quote(symbol),
      yahooFinance.quoteSummary(symbol, {
        modules: ['price', 'summaryDetail', 'financialData', 'recommendationTrend', 'summaryProfile', 'defaultKeyStatistics']
      })
    ]);

    const summary = quoteSummary?.summaryDetail || {};
    const financial = quoteSummary?.financialData || {};
    const profile = quoteSummary?.summaryProfile || {};
    const trend = quoteSummary?.recommendationTrend?.trend || [];
    const keyStats = quoteSummary?.defaultKeyStatistics || {};

    const latestRecommendation = Array.isArray(trend) ? trend[0] : null;
    const analystRatings = latestRecommendation ? {
      buy: latestRecommendation.buy || 0,
      hold: latestRecommendation.hold || 0,
      sell: latestRecommendation.sell || 0,
      strongBuy: latestRecommendation.strongBuy || 0,
      strongSell: latestRecommendation.strongSell || 0
    } : null;

    const revenue = financial.totalRevenue?.raw ?? summary.totalRevenue?.raw ?? null;
    const earnings = financial.profitMargins?.raw ?? (financial.earningsGrowth?.raw ? 'derived' : null);
    const growthRate = financial.revenueGrowth?.raw ?? financial.earningsGrowth?.raw ?? null;

    return {
      price: quote.regularMarketPrice ?? quote.price ?? null,
      currency: quote.currency || 'USD',
      marketCap: summary.marketCap?.raw ?? summary.marketCap ?? null,
      peRatio: summary.trailingPE?.raw ?? summary.trailingPE ?? keyStats.trailingPE?.raw ?? null,
      revenue,
      earnings,
      growthRate,
      analystRatings,
      company: quote.shortName || quote.longName || profile.shortName || symbol,
      symbol
    };
  } catch (error) {
    throw new Error(`Yahoo Finance: Failed to fetch ${symbol}: ${error.message}`);
  }
}

/**
 * Fetch 1-year historical price data for charting
 * @param {string} ticker - Stock ticker symbol
 * @returns {Promise<Array<{date: string, close: number, volume?: number}>>}
 */
async function yahooFinanceChartData(ticker) {
  const symbol = ticker.toUpperCase();

  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1);

    const result = await yahooFinance.chart(symbol, {
      period1: startDate,
      period2: endDate,
      interval: '1d',
      return: 'array'
    });

    const quotes = result?.quotes || [];
    return quotes
      .filter((q) => q.date && q.close != null)
      .map((q) => ({
        date: q.date instanceof Date ? q.date.toISOString().slice(0, 10) : String(q.date).slice(0, 10),
        close: q.close,
        volume: q.volume ?? null
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (error) {
    console.warn(`Yahoo Finance chart: Failed to fetch ${symbol}:`, error.message);
    return [];
  }
}

module.exports = { yahooFinanceStockData, yahooFinanceChartData };
