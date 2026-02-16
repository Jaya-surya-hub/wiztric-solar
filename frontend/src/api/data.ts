import http from "./http";

export interface Plant {
  id: number;
  name: string;
}

export interface TimeseriesPoint {
  timestamp: string;
  active_power_kw: number;
  energy_kwh?: number;
  daily_yield_kwh?: number;
  irradiance_wm2?: number;
  temp_c?: number;
}

export async function fetchPlants(): Promise<Plant[]> {
  const res = await http.get("/api/plants");
  return res.data;
}

export async function fetchTimeseries(
  plantId: number,
  params: Record<string, any> = {}
): Promise<TimeseriesPoint[]> {
  const res = await http.get(`/api/plant/${plantId}/timeseries`, { params });
  const data: TimeseriesPoint[] = Array.isArray(res.data) ? res.data : [];
  return data
    .slice()
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
}
