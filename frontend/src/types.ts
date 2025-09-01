// src/types.ts

// Matches the /metrics/realtime endpoint response
export interface RealtimeMetrics {
  total_views: number;
  total_purchases: number;
  total_revenue: number;
  top_products: ProductMetrics[];
}

// Matches the objects within top_products array
export interface ProductMetrics {
  product_id: string;
  views: number;
  name: string;
}

// Matches the /metrics/historical/product_views endpoint response
export interface HistoricalData {
  product_id: number;
  historical_data: EventDataPoint[];
}

// Matches the objects within historical_data array
export interface EventDataPoint {
  timestamp: number;
  user_id: string;
}

// Matches the data structure of an event sent to the API Gateway
export interface Event {
  event_type: string;
  user_id: string;
  timestamp: string;
  payload: Record<string, any>;
}
