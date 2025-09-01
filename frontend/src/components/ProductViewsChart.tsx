import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import type { ProductMetrics } from "../types";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ProductViewsChartProps {
  data: ProductMetrics[];
}

const ProductViewsChart: React.FC<ProductViewsChartProps> = ({ data }) => {
  const chartData = {
    labels: data.map((p) => `${p.name}`),
    datasets: [
      {
        label: "Views",
        data: data.map((p) => p.views),
        backgroundColor: "rgba(75, 192, 192, 0.6)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Top 5 Product Views",
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

export default ProductViewsChart;
