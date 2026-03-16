/**
 * EvaluatorOptimizer Loop - Improves report until score >= 7
 */
const { runResearchAgent } = require('../agents/researchAgent');
const { runAnalysisAgent } = require('../agents/analysisAgent');
const { runEvaluatorAgent } = require('../agents/evaluatorAgent');

const MIN_SCORE = 7;
const MAX_ITERATIONS = 5;

/**
 * Run the optimization loop until score >= 7 or max iterations
 * @param {string} ticker - Stock ticker symbol
 * @returns {Promise<{reportMarkdown: string, score: number, sources: string[], iterations: number}>}
 */
async function runEvaluatorOptimizer(ticker) {
  let researchData = null;
  let reportMarkdown = '';
  let score = 0;
  let feedback = null;
  let iteration = 0;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    iteration = i + 1;

    researchData = await runResearchAgent(ticker, feedback);
    reportMarkdown = await runAnalysisAgent(researchData);
    const evalResult = await runEvaluatorAgent(reportMarkdown, researchData);
    score = evalResult.score;
    feedback = evalResult.feedback;

    console.log(`[EvaluatorOptimizer] ticker=${ticker} iteration=${iteration} score=${score}`);

    if (score >= MIN_SCORE) {
      break;
    }
  }

  return {
    reportMarkdown,
    score,
    sources: researchData?.sources || [],
    priceHistory: researchData?.priceHistory || [],
    ticker,
    iterations: iteration
  };
}

module.exports = { runEvaluatorOptimizer, MIN_SCORE, MAX_ITERATIONS };
