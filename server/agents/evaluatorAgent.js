/**
 * Evaluator Agent - Scores report quality 1-10
 */
const OpenAI = require('openai');

const EVALUATOR_AGENT_PROMPT = `Score the quality of the financial report from 1 to 10.

Criteria:
- Source Count: Minimum 3 verified sources (required)
- Data Accuracy: Consistency across sources
- Coverage: All required sections present (Company Overview, Current Stock Price, Financial Performance, Financial Ratios, Revenue Growth, Earnings Analysis, Analyst Sentiment, News Sentiment, Risk Factors, Buy/Hold/Sell Summary, Sources)
- Financial Insight: Meaningful analysis, not generic
- Formatting: Correct markdown (headings, lists, etc.)

Respond with ONLY a number 1-10, nothing else.`;

const REQUIRED_SECTIONS = [
  'Company Overview',
  'Current Stock Price',
  'Financial Performance',
  'Financial Ratios',
  'Revenue Growth',
  'Earnings Analysis',
  'Analyst Sentiment',
  'News Sentiment',
  'Risk Factors',
  'Buy / Hold / Sell Summary',
  'Sources'
];

/**
 * Evaluate report quality
 * @param {string} reportMarkdown - The generated report
 * @param {object} researchData - Original research data (for heuristics)
 * @returns {Promise<{score: number, feedback?: string}>}
 */
async function runEvaluatorAgent(reportMarkdown, researchData) {
  const heuristicScore = computeHeuristicScore(reportMarkdown, researchData);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { score: heuristicScore, feedback: 'LLM not configured; using heuristic score' };
  }

  const openai = new OpenAI({ apiKey });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: EVALUATOR_AGENT_PROMPT },
        { role: 'user', content: reportMarkdown }
      ],
      temperature: 0
    });

    const content = completion.choices[0]?.message?.content?.trim() || '';
    const parsed = parseInt(content.replace(/\D/g, ''), 10);
    const llmScore = Number.isNaN(parsed) ? heuristicScore : Math.min(10, Math.max(1, parsed));

    const finalScore = Math.round((heuristicScore + llmScore) / 2);
    return {
      score: Math.min(10, Math.max(1, finalScore)),
      feedback: llmScore < 7 ? 'Improve source coverage and financial insight.' : undefined
    };
  } catch (error) {
    console.warn('Evaluator LLM failed:', error.message);
    return { score: heuristicScore, feedback: 'LLM unavailable; using heuristic' };
  }
}

function computeHeuristicScore(report, researchData) {
  let score = 0;
  const reportLower = (report || '').toLowerCase();

  for (const section of REQUIRED_SECTIONS) {
    if (reportLower.includes(section.toLowerCase())) score += 0.8;
  }

  const sourceCount = (researchData?.sources || []).length;
  if (sourceCount >= 3) score += 2;
  else if (sourceCount >= 1) score += 1;

  if (/[0-9,.%$]/.test(report) && report.length > 500) score += 1;

  return Math.min(10, Math.max(1, Math.round(score)));
}

module.exports = { runEvaluatorAgent, REQUIRED_SECTIONS };
