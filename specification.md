---

# Financial Analyzer Agent

### Software Specification

## 1. Overview

The Financial Analyzer Agent is a **web-based application** that allows users to input a stock ticker and generate a **structured financial analysis report**.

The system uses a **multi-agent architecture** built on a lightweight **MCP-style tool interface** in Node.js.

The system performs the following steps:

1. User enters a **stock ticker** in the web UI.
2. A **Research Agent** gathers financial data and news from:

   * Yahoo Finance
   * Additional financial websites
3. Data is **verified across multiple sources**.
4. A **Financial Analysis Agent** evaluates the data.
5. An **Evaluator Agent** scores the report quality.
6. An **EvaluatorOptimizer loop** runs until the score ≥ **7/10**.
7. The final report is rendered as **structured Markdown in the UI**.

---

# 2. System Goals

### Functional Goals

* Analyze any publicly traded stock
* Verify financial data with **minimum 3 sources**
* Generate structured financial reports
* Automatically improve report quality via evaluation loops
* Display analysis in a **web UI**

### Non-Functional Goals

* Reliable source verification
* High-quality financial reasoning
* Modular MCP-style architecture
* Extensible tool ecosystem

---

# 3. System Architecture

```
User
 │
 ▼
Web UI
 │
 ▼
API Server (Node.js)
 │
 ▼
Agent Orchestrator
 │
 ├── Research Agent
 │       │
 │       ├── Yahoo Finance Tool
 │       ├── Web Search Tool
 │       └── Source Verification Tool
 │
 ├── Financial Analysis Agent
 │
 ├── Evaluator Agent
 │
 └── EvaluatorOptimizer Loop
        │
        └── Iterates until score ≥ 7
```

---

# 4. Core Components

## 4.1 Web UI

Responsibilities:

* Accept stock ticker input
* Trigger analysis
* Display generated markdown report

### UI Workflow

```
User enters ticker
        │
        ▼
Click "Analyze"
        │
        ▼
API request
        │
        ▼
Display markdown report
```

### UI Stack (suggested)

* React
* Tailwind
* Markdown renderer

---

# 5. Backend Architecture

## Node.js Services

```
/server
   /agents
   /tools
   /orchestrator
   /evaluation
   /reports
```

---

# 6. Agent Design

## 6.1 Research Agent

Purpose:

Collect and verify stock data.

### Responsibilities

* Retrieve financial metrics
* Retrieve recent news
* Retrieve analyst sentiment
* Gather **minimum 3 independent sources**

### Example Sources

* Yahoo Finance
* Financial news sites
* Analyst reports
* Market analysis sites

### Output

```
{
  company,
  ticker,
  price,
  revenue,
  earnings,
  growth,
  analystRatings,
  news,
  sources:[]
}
```

---

## 6.2 Financial Analysis Agent

Purpose:

Interpret financial data and produce insights.

### Responsibilities

* Evaluate revenue growth
* Assess profitability
* Analyze valuation
* Identify risks
* Determine sentiment

### Output

Structured Markdown sections.

---

## 6.3 Evaluator Agent

Purpose:

Evaluate the **quality of the report**.

### Scoring Criteria

| Metric            | Description                          |
| ----------------- | ------------------------------------ |
| Source Count      | Minimum 3 verified sources           |
| Data Accuracy     | Consistency across sources           |
| Coverage          | All required report sections present |
| Financial Insight | Meaningful analysis                  |
| Formatting        | Correct markdown                     |

### Score Scale

```
1–10
```

Threshold:

```
>= 7 required
```

---

# 7. EvaluatorOptimizer Loop

The EvaluatorOptimizer improves output until quality threshold is met.

### Algorithm

```
loop
   research_agent -> produce data
   analysis_agent -> produce report
   evaluator_agent -> score report

   if score >= 7
       return report
   else
       provide feedback to research_agent
end loop
```

### Max Iterations

Recommended:

```
3–5 loops
```

---

# 8. Markdown Report Structure

The generated report must include:

```
# Stock Analysis: {Company} ({Ticker})

## Company Overview

## Current Stock Price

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
```

---

# 9. MCP Tool Definitions

The system uses **MCP-style tools** callable by agents.

---

## Tool: Yahoo Finance Data

Purpose:

Retrieve structured stock data.

```
tool: yahoo_finance_stock_data

input:
{
  ticker: string
}

output:
{
  price
  marketCap
  peRatio
  revenue
  earnings
  growthRate
  analystRatings
}
```

---

## Tool: Web Research Tool

Purpose:

Gather additional financial context.

```
tool: web_research

input:
{
  query: string,
  ticker: string
}

output:
{
  articles:[
     {
       title,
       url,
       summary
     }
  ]
}
```

---

## Tool: Source Verification Tool

Purpose:

Ensure credibility of gathered information.

```
tool: verify_sources

input:
{
  sources:[url]
}

output:
{
  verifiedSources:[url],
  credibilityScore
}
```

---

## Tool: Financial Metrics Aggregator

Purpose:

Combine metrics from multiple sources.

```
tool: aggregate_financial_data

input:
{
  datasets:[]
}

output:
{
  consensusMetrics
}
```

---

# 10. Agent Prompts

## Research Agent Prompt

Goal:

```
Collect financial information about the given stock.
Ensure minimum 3 independent sources.
Prefer financial websites and credible data providers.
Return structured financial data.
```

---

## Analysis Agent Prompt

Goal:

```
Analyze financial metrics and produce a structured report.

Focus on:
- profitability
- growth
- valuation
- sentiment
- risk
```

---

## Evaluator Agent Prompt

Goal:

```
Score the quality of the financial report from 1 to 10.

Criteria:
- verified sources
- completeness
- accuracy
- financial insight
- formatting
```

---

# 11. API Design

## Endpoint

```
POST /analyze-stock
```

### Request

```
{
  ticker: "AAPL"
}
```

### Response

```
{
  reportMarkdown,
  score,
  sources
}
```

---

# 12. Security Considerations

* Sanitize web research results
* Prevent prompt injection
* Filter malicious links
* Rate limit external requests

---

# 13. Performance Considerations

* Cache stock data
* Parallelize research tasks
* Limit evaluation loops

---

# 14. Logging

System logs:

```
research logs
evaluation scores
sources retrieved
iteration count
```

---

# 15. Future Extensions

Possible enhancements:

* Portfolio analysis
* Historical trend modeling
* Risk scoring
* Earnings call analysis
* Real-time monitoring
* Multiple stock comparison

---

# 16. High-Level Implementation Flow

```
User enters ticker
       │
       ▼
API receives request
       │
       ▼
Agent Orchestrator starts
       │
       ▼
Research Agent gathers data
       │
       ▼
Analysis Agent creates report
       │
       ▼
Evaluator Agent scores
       │
       ▼
score >= 7 ?
     │        │
     yes      no
     │        │
     ▼        ▼
 return    refine research
 report      loop
```

