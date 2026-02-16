import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { fetchPlants, fetchTimeseries, Plant, TimeseriesPoint } from "./api/data";

const Dashboard: React.FC = () => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [series, setSeries] = useState<TimeseriesPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPlants = async () => {
      try {
        const data = await fetchPlants();
        setPlants(data);
        if (data.length > 0) setSelectedPlant(data[0]);
      } catch {
        setError("Failed to load plants");
      }
    };
    loadPlants();
  }, []);

  useEffect(() => {
    if (!selectedPlant) return;
    const loadSeries = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTimeseries(selectedPlant.id, { limit: 288 });
        setSeries(data);
      } catch {
        setError("Failed to load timeseries");
      } finally {
        setLoading(false);
      }
    };
    loadSeries();
    const id = setInterval(loadSeries, 30000);
    return () => clearInterval(id);
  }, [selectedPlant]);

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
        Wiztric Technologies – Plant Performance
      </h1>
      <p style={{ marginBottom: 16 }}>
        Real-time monitoring using backend API at{" "}
        <code>{import.meta.env.VITE_API_URL}</code>
      </p>

      <div style={{ marginBottom: 16 }}>
        <label style={{ marginRight: 8 }}>Plant:</label>
        <select
          value={selectedPlant?.id ?? ""}
          onChange={(e) =>
            setSelectedPlant(
              plants.find((p) => p.id === Number(e.target.value)) || null
            )
          }
        >
          {plants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: 8 }}>
          {error}
        </div>
      )}

      <div
        style={{
          height: 400,
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          padding: 12
        }}
      >
        {loading && series.length === 0 ? (
          <div>Loading data…</div>
        ) : series.length === 0 ? (
          <div>No data available</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(val) =>
                  new Date(val).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  })
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(val) => new Date(val).toLocaleString()}
              />
              <Line
                type="monotone"
                dataKey="active_power_kw"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
