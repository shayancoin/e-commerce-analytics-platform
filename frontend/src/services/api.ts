import type { RealtimeMetrics, HistoricalData } from "../types";

const API_BASE_URL = "http://172.31.44.214:8001";

export const fetchRealtimeMetrics = async (): Promise<RealtimeMetrics> => {
  const response = await fetch(`${API_BASE_URL}/metrics/realtime`);
  if (!response.ok) {
    throw new Error("Failed to fetch real-time metrics");
  }
  return response.json();
};

export const fetchHistoricalData = async (
  productId: number
): Promise<HistoricalData> => {
  const response = await fetch(
    `${API_BASE_URL}/metrics/historical/product_views?product_id=${productId}`
  );
  if (!response.ok) {
    throw new Error("Failed to fetch historical data");
  }
  return response.json();
};
