/**
 * Agent Orchestrator - Coordinates research, analysis, and evaluation
 */
const { runEvaluatorOptimizer } = require('../evaluation/evaluatorOptimizer');

/**
 * Orchestrate full analysis pipeline for a ticker
 * @param {string} ticker - Stock ticker symbol
 * @returns {Promise<{reportMarkdown: string, score: number, sources: string[]}>}
 */
async function orchestrate(ticker) {
  const result = await runEvaluatorOptimizer(ticker);

  console.log(`[Orchestrator] Completed: ticker=${ticker} score=${result.score} sources=${result.sources.length} iterations=${result.iterations}`);

  return {
    reportMarkdown: result.reportMarkdown,
    score: result.score,
    sources: result.sources,
    priceHistory: result.priceHistory,
    ticker
  };
}

module.exports = { orchestrate };
