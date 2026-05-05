# Speedometer — Frontend

React single-page application that connects to the backend over WebSockets and displays a live-updating speedometer dashboard.

---

## 1. What It Renders


| UI element                 | Library                | Updates                         |
| -------------------------- | ---------------------- | ------------------------------- |
| Speedometer gauge + needle | `react-d3-speedometer` | Every socket event (~1 s)       |
| Speed history line chart   | `recharts`             | Every socket event (~1 s)       |
| Min / Avg / Max stats      | Plain JS               | Derived from history array      |
| Connection status badge    | CSS classes            | On WebSocket connect/disconnect |


---

## 2. Tech Stack


| Package                | Version | Role                                       |
| ---------------------- | ------- | ------------------------------------------ |
| `react`                | 18.3    | UI framework                               |
| `react-dom`            | 18.3    | DOM renderer                               |
| `vite`                 | 5.3     | Dev server (HMR) + production bundler      |
| `@vitejs/plugin-react` | 4.3     | Vite plugin — JSX transform + Fast Refresh |
| `socket.io-client`     | 4.7     | WebSocket client — connects to the backend |
| `react-d3-speedometer` | 3.1     | Animated needle gauge component            |
| `recharts`             | 2.12    | Line chart for speed history               |


---

## 3. Folder Structure

```
frontend/
├── package.json
├── vite.config.js          Dev server config + /api proxy
├── index.html              HTML shell — mounts <div id="root">
└── src/
    ├── main.jsx            React entry — renders <App> into #root
    ├── App.jsx             Root component — layout + state ownership
    ├── index.css           Global dark-cockpit CSS theme
    ├── hooks/
    │   └── useSocket.js    WebSocket connection + history state
    └── components/
        ├── SpeedHistory.jsx    Recharts rolling 60-s line chart
```

---

## 4. How to Run

### Prerequisites

- Node.js 18+
- Backend running on `http://localhost:4000`

### Steps

```bash
# 1 — Install dependencies (first time only)
npm install --legacy-peer-deps

# 2 — Start the development server
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### Other scripts

```bash
npm run build    # Compile to production-ready static files in /dist
npm run preview  # Serve the /dist output locally to test the build
```

---

## 5. Environment Variables

Vite exposes variables prefixed with `VITE_` to the browser bundle. Create a `.env` file in the `frontend/` folder if you need to override defaults.


| Variable          | Default                 | Description                                                                                               |
| ----------------- | ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `VITE_SOCKET_URL` | `http://localhost:4000` | Socket.io server URL. Baked into the JS bundle at **build time** — changing this at runtime has no effect |


> **Important:** Vite inlines `VITE_`* values at build time. If you change `VITE_SOCKET_URL`, you must run `npm run build` again.

---

## 6. Component Tree

```
<App>
 ├── <header>
 │    ├── .logo           "⚡ SpeedoMeter"
 │    └── .status-badge   "Live · Socket connected" / "Connecting…"
 │
 └── <main>   (CSS grid — 2 columns on desktop, 1 on mobile)
      │
      ├── .gauge-section  (left column)
      │    ├── <ReactSpeedometer speed={speed} />
      │    └── .stats-row   Min · Avg · Max
      │
      └── <SpeedHistory history={history} />  (right column)
```

All state (`speed`, `history`, `isConnected`) lives in `App` via the `useSocket` hook. Child components are pure — they receive props and render.

---

## 7. Module Breakdown

### `main.jsx`

The React entry point. Mounts `<App>` into `<div id="root">` defined in `index.html`.

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

### `App.jsx`

Owns all shared state. Computes session stats. Renders the two-column layout.

```jsx
const { speed, history, isConnected } = useSocket();

// Session stats — derived, not stored separately
const stats = history.length > 0 ? {
  min: Math.min(...history.map(h => h.speed)).toFixed(1),
  avg: (history.reduce((s, h) => s + h.speed, 0) / history.length).toFixed(1),
  max: Math.max(...history.map(h => h.speed)).toFixed(1),
} : null;
```

**ReactSpeedometer configuration:**


| Prop                       | Value                           | Effect                      |
| -------------------------- | ------------------------------- | --------------------------- |
| `minValue / maxValue`      | `0 / 200`                       | km/h range                  |
| `customSegmentStops`       | `[0, 67, 133, 200]`             | Zone boundaries             |
| `segmentColors`            | `['green','#FFFF00','#FF0000']` | Green → Yellow → Red        |
| `needleTransitionDuration` | `900` ms                        | Smooth animation per update |
| `needleTransition`         | `'easeElastic'`                 | Spring-like needle feel     |
| `currentValueText`         | `${speed} km/h`                 | Text under the gauge        |
| `ringWidth`                | `40`                            | Arc thickness in px         |


---

### `hooks/useSocket.js`

The most important file in the frontend. Manages all real-time data.

#### Lifecycle

```
Component mounts
│
├── Effect 1: Seed chart from REST
│   fetch('http://localhost:4000/api/speed/history?limit=60')
│   → setHistory(points)      pre-populate chart immediately
│   → setSpeed(lastPoint)     pre-set gauge
│
└── Effect 2: Open Socket.io WebSocket
    io('http://localhost:4000', { transports: ['websocket'] })
    │
    ├── on('connect')      → setIsConnected(true)
    ├── on('disconnect')   → setIsConnected(false)
    └── on('speed_update') →
            setSpeed(point.speed)
            setHistory(prev → slide window)

Component unmounts
    socket.disconnect()   ← cleanup function in useEffect return
```

---

### `components/GaugeChart.jsx`

An alternative gauge implementation using `@mui/x-charts` `<Gauge>` primitives. Built and available but **not currently wired into `App.jsx`** — the project currently uses `react-d3-speedometer` instead.

**Architecture of `GaugeChart`:**

```
<Gauge>                        ← MUI container; renders arc + handles layout
  ├── arc rendering            ← built-in GaugeReferenceArc + GaugeValueArc (via Gauge)
  ├── <GaugeNeedle />          ← custom child using useGaugeState()
  │    └── CSS transform + transition  ← smooth rotation animation
  └── <SpeedLabel />           ← custom child using useGaugeState() for cx/cy
       └── style={{ fill }}    ← inline CSS overrides MUI theme (avoids black text)
```

---

## 8. Data Flow Inside the Frontend

```
Backend emits 'speed_update'
          │
          ▼
  useSocket.js — socket.on('speed_update', data)
          │
          ├──► setSpeed(data.speed)
          │         │
          │         ▼
          │    App.jsx → speed prop
          │         │
          │         ▼
          │    <ReactSpeedometer value={speed} />
          │         └── needle animates to new position
          │
          └──► setHistory(prev → slide window)
                    │
                    ▼
               App.jsx → history prop
                    │
                    ├──► <SpeedHistory history={history} />
                    │         └── chart extends by one point
                    │
                    └──► stats (min/avg/max) recomputed inline
```

---

## 9. Vite Configuration

```js
// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
```

---

## 10. Design Decisions

**Why seed via REST on mount, not just wait for sockets?**  
The first socket event arrives at most 1 second after page load. But the chart would be completely blank during that time. The REST call on mount pre-fills the last 60 seconds of data instantly, so the chart is immediately useful.

**Why are Socket.io and REST both used?**
They serve different purposes:

- **REST** — query interface for historical data (ad hoc, flexible, cacheable)
- **WebSocket** — push interface for live data (low latency, persistent)

Using only WebSocket would mean a blank chart on load. Using only REST would require polling every second, which adds latency and unnecessary server load.