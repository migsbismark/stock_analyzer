/**
 * Financial Data Aggregator - Combines metrics from multiple sources into consensus
 */

/**
 * Aggregate financial datasets and resolve conflicts
 * @param {Array<object>} datasets - Array of financial data objects from different sources
 * @returns {object} Consensus metrics
 */
function aggregateFinancialData(datasets) {
  if (!datasets || datasets.length === 0) {
    return {};
  }

  const consensus = {};
  const numericFields = ['price', 'marketCap', 'peRatio', 'revenue', 'earnings', 'growthRate'];
  const objectFields = ['analystRatings'];

  for (const field of numericFields) {
    const values = datasets
      .map((d) => d[field])
      .filter((v) => v != null && typeof v === 'number');

    if (values.length > 0) {
      consensus[field] = values.reduce((a, b) => a + b, 0) / values.length;
    } else {
      const first = datasets.find((d) => d[field] != null);
      consensus[field] = first ? first[field] : null;
    }
  }

  for (const field of objectFields) {
    const withData = datasets.filter((d) => d[field] && typeof d[field] === 'object');
    if (withData.length > 0) {
      consensus[field] = withData[0][field];
    }
  }

  const first = datasets[0];
  consensus.company = first?.company ?? null;
  consensus.ticker = first?.ticker ?? first?.symbol ?? null;
  consensus.currency = first?.currency ?? 'USD';

  return consensus;
}

module.exports = { aggregateFinancialData };
