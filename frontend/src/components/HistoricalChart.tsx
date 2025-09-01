import React, { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import type { EventDataPoint } from "../types";
import { fetchHistoricalData } from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface HistoricalChartProps {
  productId: number;
}

const HistoricalChart: React.FC<HistoricalChartProps> = ({ productId }) => {
  const [data, setData] = useState<EventDataPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const getHistoricalData = async () => {
      setLoading(true);
      try {
        const response = await fetchHistoricalData(productId);
        setData(response.historical_data);
      } catch (error) {
        console.error("Error fetching historical data:", error);
      } finally {
        setLoading(false);
      }
    };

    getHistoricalData();
  }, [productId]);

  if (loading) return <div>Loading historical data...</div>;

  const chartData = {
    labels: data.map((point) =>
      new Date(point.timestamp * 1000).toLocaleTimeString()
    ),
    datasets: [
      {
        label: `Views for Product ${productId}`,
        data: data.map((_, index) => index + 1), // Simple count for demonstration
        borderColor: "rgba(54, 162, 235, 1)",
        backgroundColor: "rgba(54, 162, 235, 0.2)",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: `Historical Views for Product ${productId}`,
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default HistoricalChart;
