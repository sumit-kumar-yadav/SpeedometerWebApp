import SpeedHistory from './components/SpeedHistory';
import { useSocket } from './hooks/useSocket';
import ReactSpeedometer from "react-d3-speedometer";

export default function App() {
  const { speed, history, isConnected } = useSocket();

  const stats = history.length > 0
    ? {
      min: Math.min(...history.map((h) => h.speed)).toFixed(1),
      avg: (history.reduce((sum, h) => sum + h.speed, 0) / history.length).toFixed(1),
      max: Math.max(...history.map((h) => h.speed)).toFixed(1),
    }
    : null;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="logo">
          <span>⚡</span> SpeedoMeter
        </div>

        <div className={`status-badge ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot" />
          {isConnected ? 'Live · Socket connected' : 'Connecting…'}
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="app-main">

        {/* Left column — gauge + session stats */}
        <div className="gauge-section">

          <ReactSpeedometer
            minValue={0}
            maxValue={200}
            width={300}
            height={240}
            dimensionUnit="px"
            value={speed}
            needleColor="white"
            customSegmentStops={[0, 67, 133, 200]}
            segmentColors={["green", "#FFFF00", "#FF0000"]}
            needleTransitionDuration={900}
            needleTransition="easeElastic"
            currentValueText={`${speed} km/h`}
            textColor="white"
            ringWidth={40}
            maxSegmentLabels={3}
          />

          {stats && (
            <div className="stats-row">
              <div className="stat">
                <span className="stat-label">Min</span>
                <span className="stat-value green">{stats.min}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Avg</span>
                <span className="stat-value blue">{stats.avg}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Max</span>
                <span className="stat-value red">{stats.max}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right column — time-series chart */}
        <SpeedHistory history={history} />
      </main>
    </div>
  );
}
