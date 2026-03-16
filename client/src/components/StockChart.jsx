import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function StockChart({ data, ticker }) {
  if (!data || !Array.isArray(data) || data.length === 0) return null;

  const chartData = data.map(({ date, close }) => ({
    date: typeof date === 'string' ? date.slice(5) : String(date).slice(5),
    close: Number(Number(close).toFixed(2)),
    display: `$${close.toFixed(2)}`
  }));

  return (
    <div className="mt-8 pt-6 border-t border-slate-700">
      <h3 className="text-lg font-semibold text-slate-100 mb-4">
        Price History — Past Year ({ticker})
      </h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tick={{ fill: '#94a3b8' }} />
            <YAxis stroke="#94a3b8" fontSize={11} tick={{ fill: '#94a3b8' }} tickFormatter={(v) => `$${v}`} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={([value]) => [`$${Number(value).toFixed(2)}`, 'Close']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Line type="monotone" dataKey="close" stroke="#10b981" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
