/**
 * Source Verification Tool - Validates credibility of gathered sources
 */
const { TRUSTED_FINANCIAL_DOMAINS } = require('./webResearch');

/**
 * Validate source domains and filter low-credibility sources
 * @param {string[]} sourceUrls - Array of source URLs
 * @returns {Promise<{verifiedSources: string[], credibilityScore: number}>}
 */
async function verifySources(sourceUrls) {
  if (!Array.isArray(sourceUrls) || sourceUrls.length === 0) {
    return { verifiedSources: [], credibilityScore: 0 };
  }

  const verified = [];
  let totalScore = 0;

  for (const urlStr of sourceUrls) {
    try {
      const url = new URL(urlStr);
      const host = url.hostname.replace(/^www\./, '');

      const isTrusted = TRUSTED_FINANCIAL_DOMAINS.some(
        (d) => host === d || host.endsWith('.' + d)
      );

      if (isTrusted) {
        verified.push(urlStr);
        totalScore += 1;
      } else {
        const hasFinancialKeywords = /finance|invest|market|stock|business|reuters|bloomberg|sec/i.test(host);
        if (hasFinancialKeywords) {
          verified.push(urlStr);
          totalScore += 0.5;
        }
      }
    } catch {
    }
  }

  const credibilityScore = verified.length > 0
    ? Math.min(10, Math.round((totalScore / verified.length) * 10))
    : 0;

  return {
    verifiedSources: [...new Set(verified)],
    credibilityScore
  };
}

module.exports = { verifySources };
