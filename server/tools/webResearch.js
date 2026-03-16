/**
 * Web Research Tool - MCP-style tool for gathering financial articles/context
 */
const axios = require('axios');

const TRUSTED_FINANCIAL_DOMAINS = [
  'finance.yahoo.com',
  'reuters.com',
  'bloomberg.com',
  'marketwatch.com',
  'cnbc.com',
  'sec.gov',
  'businesswire.com',
  'prnewswire.com',
  'investing.com',
  'fool.com',
  'morningstar.com',
  'barrons.com'
];

/**
 * Fetch financial news from Yahoo Finance RSS feed
 * @param {string} ticker - Stock ticker symbol
 * @param {string} [query] - Optional search query
 * @returns {Promise<{articles: Array<{title: string, url: string, summary: string}>}>}
 */
async function webResearch(ticker, query) {
  const symbol = ticker.toUpperCase();
  const searchQuery = query || `${symbol} stock news`;

  const articles = [];

  try {
    const rssUrl = `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${symbol}&region=US&lang=en-US`;
    const response = await axios.get(rssUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'FinancialAnalyzer/1.0' }
    });

    const xml = response.data;
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

    for (const match of itemMatches) {
      const item = match[1];
      const titleMatch = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/);
      const linkMatch = item.match(/<link>(.*?)<\/link>/);
      const descMatch = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/);

      const title = (titleMatch && (titleMatch[1] || titleMatch[2])) ? (titleMatch[1] || titleMatch[2]).trim() : 'Untitled';
      const url = linkMatch ? linkMatch[1].trim() : '';
      const summary = (descMatch && (descMatch[1] || descMatch[2]))
        ? (descMatch[1] || descMatch[2]).replace(/<[^>]+>/g, '').trim().slice(0, 300)
        : '';

      if (title && url) {
        articles.push({ title, url, summary });
      }

      if (articles.length >= 10) break;
    }
  } catch (error) {
    console.warn('Web research RSS fetch failed:', error.message);
  }

  return { articles };
}

module.exports = { webResearch, TRUSTED_FINANCIAL_DOMAINS };
