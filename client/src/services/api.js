/**
 * API service for stock analysis
 */
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function analyzeStock(ticker) {
  const base = API_BASE || '';
  const url = base ? `${base}/analyze-stock` : '/analyze-stock';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticker: ticker.trim().toUpperCase() })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || err.error || `Request failed: ${res.status}`);
  }

  return res.json();
}
