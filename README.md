# Financial Analyzer Agent

A web-based stock analysis application that generates structured financial reports using a multi-agent architecture.

## Features

- **Stock ticker input** — Enter any publicly traded ticker (e.g. AAPL, GOOGL)
- **Multi-source research** — Yahoo Finance + financial news
- **Structured report** — Company overview, financial performance, ratios, sentiment, risks
- **Price history chart** — "View Price Chart" button opens 1-year price chart in a new window
- **Quality loop** — EvaluatorOptimizer runs until report score ≥ 7/10
- **Web UI** — React + Tailwind + Markdown rendering

## Quick Start

```bash
# Install dependencies (root + client)
npm install
cd client && npm install && cd ..

# Run server and client
npm run dev
```

- **API**: http://localhost:3001  
- **UI**: http://localhost:5173 (Vite dev server)

## Configuration

Create `.env` in the project root:

```
OPENAI_API_KEY=sk-...   # Optional: enables LLM-based analysis & evaluation
PORT=3001               # Server port
```

Without `OPENAI_API_KEY`, the system uses template-based reports and heuristic scoring.

## Price History Chart

Each report includes a **View Price Chart** button that opens the chart in a new window. The chart shows daily closing prices, fetched from Yahoo Finance, and is rendered with Recharts as a responsive line chart. It appears below the markdown report content with a visual summary of the stock’s performance over the past year.

## API

**POST** `/analyze-stock`

```json
// Request
{ "ticker": "AAPL" }

// Response
{
  "reportMarkdown": "# Stock Analysis: ...",
  "score": 8,
  "sources": ["https://finance.yahoo.com", ...],
  "priceHistory": [{ "date": "2024-03-15", "close": 173.25, "volume": 12345678 }, ...],
  "ticker": "AAPL"
}
```

## Project Structure

```
/server
  /agents     — Research, Analysis, Evaluator
  /tools      — Yahoo Finance, Web Research, Source Verification, Aggregator
  /evaluation — EvaluatorOptimizer loop
  /orchestrator
  /routes
/client
  /components   — StockAnalyzer
  /public      — chart.html (standalone chart page)
  /services
```

## License

ISC
