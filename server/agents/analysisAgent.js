/**
 * Financial Analysis Agent - Interprets data and produces structured markdown report
 */
const OpenAI = require('openai');

const REPORT_TEMPLATE = `# Stock Analysis: {Company} ({Ticker})

## Company Overview

## Current Stock Price

## Price History (Past Year)
*(Click "View Price Chart" below to open a 1-year price chart in a new window.)*

## Financial Performance
- Revenue
- Earnings
- Growth

## Financial Ratios
- P/E
- Debt Ratio
- Margins

## Revenue Growth

## Earnings Analysis

## Analyst Sentiment

## News Sentiment

## Risk Factors

## Buy / Hold / Sell Summary

## Sources
`;

const ANALYSIS_AGENT_PROMPT = `Analyze financial metrics and produce a structured report.
Focus on:
- profitability
- growth
- valuation
- sentiment
- risk

Output valid Markdown. Include all sections from the template. Be concise but insightful.`;

/**
 * Generate structured markdown report using LLM
 * @param {object} researchData - Data from research agent
 * @returns {Promise<string>} Markdown report
 */
async function runAnalysisAgent(researchData) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return generateFallbackReport(researchData);
  }

  const openai = new OpenAI({ apiKey });

  const dataSummary = JSON.stringify({
    company: researchData.company,
    ticker: researchData.ticker,
    price: researchData.price,
    marketCap: researchData.marketCap,
    peRatio: researchData.peRatio,
    revenue: researchData.revenue,
    earnings: researchData.earnings,
    growth: researchData.growth,
    analystRatings: researchData.analystRatings,
    newsHeadlines: (researchData.news || []).map((n) => n.title).slice(0, 5),
    sources: researchData.sources || []
  }, null, 2);

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: ANALYSIS_AGENT_PROMPT
        },
        {
          role: 'user',
          content: `Generate a financial analysis report for this stock. Use this structured data:\n\n${dataSummary}\n\n${REPORT_TEMPLATE}\n\nProduce a complete markdown report with all sections filled in.`
        }
      ],
      temperature: 0.3
    });

    const content = completion.choices[0]?.message?.content;
    return content && content.trim().length > 0 ? content : generateFallbackReport(researchData);
  } catch (error) {
    console.warn('Analysis agent LLM failed:', error.message);
    return generateFallbackReport(researchData);
  }
}

function generateFallbackReport(data) {
  const d = data;
  const ratings = d.analystRatings;
  const analystSummary = ratings
    ? `Strong Buy: ${ratings.strongBuy || 0}, Buy: ${ratings.buy || 0}, Hold: ${ratings.hold || 0}, Sell: ${ratings.sell || 0}, Strong Sell: ${ratings.strongSell || 0}`
    : 'Not available';

  const newsItems = (d.news || [])
    .slice(0, 3)
    .map((n) => `- ${n.title}`)
    .join('\n') || '- No recent news available';

  return `# Stock Analysis: ${d.company || d.ticker} (${d.ticker})

## Company Overview
${d.company || d.ticker} is a publicly traded company. Analysis based on available financial data.

## Current Stock Price
**$${d.price ?? 'N/A'}** ${d.currency || 'USD'}

## Price History (Past Year)
${formatPriceHistorySection(d.priceHistory)}

## Financial Performance
- **Revenue**: ${d.revenue != null ? formatNumber(d.revenue) : 'N/A'}
- **Earnings**: ${d.earnings != null ? (typeof d.earnings === 'number' ? formatNumber(d.earnings) : String(d.earnings)) : 'N/A'}
- **Growth**: ${d.growth != null ? `${(d.growth * 100).toFixed(2)}%` : 'N/A'}

## Financial Ratios
- **P/E Ratio**: ${d.peRatio != null ? d.peRatio.toFixed(2) : 'N/A'}
- **Market Cap**: ${d.marketCap != null ? formatNumber(d.marketCap) : 'N/A'}

## Revenue Growth
${d.growth != null ? `Revenue growth rate: ${(d.growth * 100).toFixed(2)}%` : 'Data not available'}

## Earnings Analysis
Earnings data from Yahoo Finance. ${d.earnings != null ? 'Profitability metrics available.' : 'Limited data.'}

## Analyst Sentiment
${analystSummary}

## News Sentiment
Recent headlines:
${newsItems}

## Risk Factors
Market volatility, sector-specific risks, and macroeconomic factors apply. Consult professional advisors.

## Buy / Hold / Sell Summary
Based on available data: Review analyst ratings and news sentiment above. This is not investment advice.

## Sources
${(d.sources || []).map((s) => `- ${s}`).join('\n') || '- Yahoo Finance'}
`;
}

function formatPriceHistorySection(history) {
  if (!history || history.length === 0) return 'Daily closing prices are displayed in the chart above.';
  const first = history[0];
  const last = history[history.length - 1];
  const min = Math.min(...history.map((p) => p.close));
  const max = Math.max(...history.map((p) => p.close));
  const change = first && last ? ((last.close - first.close) / first.close * 100).toFixed(2) : null;
  return `Daily closing prices from ${first.date} to ${last.date}. ` +
    `Range: $${min.toFixed(2)} - $${max.toFixed(2)}. ` +
    (change != null ? `One-year change: ${Number(change) >= 0 ? '+' : ''}${change}%. ` : '') +
    'Click "View Price Chart" to see the full trend.';
}

function formatNumber(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K';
  return String(n);
}

module.exports = { runAnalysisAgent, REPORT_TEMPLATE };
