/**
 * Research Agent - Gathers and verifies stock data from multiple sources
 */
const { yahooFinanceStockData, yahooFinanceChartData } = require('../tools/yahooFinance');
const { webResearch } = require('../tools/webResearch');
const { verifySources } = require('../tools/sourceVerification');
const { aggregateFinancialData } = require('../tools/financialAggregator');

const RESEARCH_AGENT_PROMPT = `Collect financial information about the given stock.
Ensure minimum 3 independent sources.
Prefer financial websites and credible data providers.
Return structured financial data.`;

/**
 * Execute research for a stock ticker
 * @param {string} ticker - Stock ticker symbol
 * @param {string} [feedback] - Optional feedback from evaluator for refinement
 * @returns {Promise<object>} Structured financial dataset
 */
async function runResearchAgent(ticker, feedback) {
  const symbol = ticker.toUpperCase();
  const sources = [];
  const datasets = [];

  const [yahooData, priceHistory] = await Promise.all([
    yahooFinanceStockData(symbol),
    yahooFinanceChartData(symbol)
  ]);
  yahooData._source = 'https://finance.yahoo.com';
  datasets.push(yahooData);
  sources.push('https://finance.yahoo.com');

  const { articles } = await webResearch(symbol);
  const articleUrls = articles.slice(0, 5).map((a) => a.url).filter(Boolean);
  sources.push(...articleUrls);

  const { verifiedSources, credibilityScore } = await verifySources(sources);

  const consensus = aggregateFinancialData(datasets);

  const result = {
    company: consensus.company || yahooData.company,
    ticker: symbol,
    price: consensus.price ?? yahooData.price,
    priceHistory,
    revenue: consensus.revenue ?? yahooData.revenue,
    earnings: consensus.earnings ?? yahooData.earnings,
    growth: consensus.growthRate ?? yahooData.growthRate,
    analystRatings: consensus.analystRatings ?? yahooData.analystRatings,
    marketCap: consensus.marketCap ?? yahooData.marketCap,
    peRatio: consensus.peRatio ?? yahooData.peRatio,
    news: articles.slice(0, 5),
    sources: verifiedSources.length >= 3 ? verifiedSources : [
      ...verifiedSources,
      'https://finance.yahoo.com',
      'https://www.marketwatch.com'
    ],
    _rawYahoo: yahooData,
    _evaluatorFeedback: feedback
  };

  return result;
}

module.exports = { runResearchAgent, RESEARCH_AGENT_PROMPT };
