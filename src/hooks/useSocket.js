import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

const HISTORY_LIMIT = 60;

export function useSocket() {
  const [speed, setSpeed] = useState(0);
  const [history, setHistory] = useState([]);
  const [isConnected, setConnected] = useState(false);

  const socketRef = useRef(null);

  // ── Seed the chart from REST on first render ────────────────────────────
  useEffect(() => {
    fetch('http://localhost:4000/api/speed/history?limit=60')
      .then((r) => r.json())
      .then((rows) => {
        const points = rows.map(formatRow);
        setHistory(points);
        if (points.length > 0) {
          setSpeed(points[points.length - 1].speed);
        }
      })
      .catch(() => { });
  }, []);

  // ── Socket.io connection ────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      // Prefer raw WebSocket; avoids the extra HTTP long-poll round-trip.
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('speed_update', (data) => {
      const point = formatRow(data);

      setSpeed(point.speed);

      // Slide the window: append the new point and drop the oldest if needed.
      setHistory((prev) => {
        const next = [...prev, point];
        return next.length > HISTORY_LIMIT
          ? next.slice(next.length - HISTORY_LIMIT)
          : next;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { speed, history, isConnected };
}

function formatRow(row) {
  return {
    time: new Date(row.recorded_at).toLocaleTimeString(),
    speed: parseFloat(row.speed),
  };
}
