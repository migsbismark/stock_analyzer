import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { analyzeStock } from '../services/api';

export function StockAnalyzer() {
  const [ticker, setTicker] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!ticker.trim()) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const data = await analyzeStock(ticker);
      setReport(data);
    } catch (err) {
      setError(err.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <header className="text-center mb-12">
          <h1 className="text-3xl font-bold text-emerald-400 tracking-tight">
            Financial Analyzer Agent
          </h1>
          <p className="mt-2 text-slate-400">
            Enter a stock ticker to generate a structured financial analysis report
          </p>
        </header>

        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3 mb-10">
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            placeholder="e.g. AAPL, GOOGL, MSFT"
            className="flex-1 px-4 py-3 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            maxLength={5}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !ticker.trim()}
            className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Analyzing…' : 'Analyze'}
          </button>
        </form>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-900/40 border border-red-700 text-red-200">
            {error}
          </div>
        )}

        {loading && (
          <div className="mb-6 p-6 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-300 text-center">
            <p>Researching {ticker}…</p>
            <p className="mt-1 text-sm text-slate-500">Gathering data, analyzing, and evaluating quality…</p>
          </div>
        )}

        {report && !loading && (
          <article className="rounded-xl bg-slate-800/50 border border-slate-700">
            {report.score != null && (
              <div className="px-6 py-3 bg-slate-800/80 border-b border-slate-700 text-sm text-slate-400">
                Report quality score: <span className="text-emerald-400 font-medium">{report.score}/10</span>
                {report.sources?.length > 0 && (
                  <span className="ml-4">Sources: {report.sources.length}</span>
                )}
              </div>
            )}
            <div className="p-6 prose prose-invert prose-slate max-w-none
              prose-headings:text-slate-100 prose-p:text-slate-300
              prose-strong:text-slate-100 prose-a:text-emerald-400 prose-a:no-underline
              prose-ul:text-slate-300 prose-li:text-slate-300">
              <ReactMarkdown>{report.reportMarkdown}</ReactMarkdown>
            </div>
            <div className="px-6 pb-6">
              <button
                type="button"
                onClick={() => {
                  const sym = report.ticker || ticker.trim().toUpperCase();
                  const chartUrl = `${window.location.origin}/chart.html?ticker=${encodeURIComponent(sym)}`;
                  window.open(chartUrl, 'chart', 'width=950,height=550,scrollbars=yes');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
              >
                View Price Chart →
              </button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
