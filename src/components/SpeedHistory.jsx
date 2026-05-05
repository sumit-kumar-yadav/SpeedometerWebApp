import {
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

// Zone thresholds — mirror the Speedometer colour zones.
const ZONE_CAUTION = 67;
const ZONE_DANGER  = 133;

export default function SpeedHistory({ history }) {
  if (history.length === 0) {
    return (
      <div className="chart-card">
        <p className="chart-title">Speed History (last 60 s)</p>
        <div className="empty-chart">Waiting for first reading…</div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <p className="chart-title">Speed History — last {history.length} s</p>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart
          data={history}
          margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" vertical={false} />

          <XAxis
            dataKey="time"
            tick={{ fill: '#475569', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            domain={[0, 200]}
            tickCount={6}
            tick={{ fill: '#475569', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={32}
          />

          <Tooltip
            contentStyle={{
              background: '#0f1b2d',
              border: '1px solid #1e3a5f',
              borderRadius: 10,
            }}
            labelStyle={{ color: '#64748b', fontSize: 11 }}
            itemStyle={{ color: '#60a5fa', fontSize: 15, fontWeight: 700 }}
            formatter={(v) => [`${v} km/h`, 'Speed']}
          />

          {/* Dashed zone-boundary lines for visual reference */}
          <ReferenceLine
            y={ZONE_CAUTION}
            stroke="#22c55e" strokeDasharray="5 3" strokeWidth={1}
            label={{ value: `${ZONE_CAUTION}`, position: 'insideTopRight', fill: '#22c55e', fontSize: 10 }}
          />
          <ReferenceLine
            y={ZONE_DANGER}
            stroke="#eab308" strokeDasharray="5 3" strokeWidth={1}
            label={{ value: `${ZONE_DANGER}`, position: 'insideTopRight', fill: '#eab308', fontSize: 10 }}
          />

          <Line
            type="monotone"
            dataKey="speed"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
