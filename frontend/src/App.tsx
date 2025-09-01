"use client";

import { useState, useEffect } from "react";
import { fetchRealtimeMetrics } from "./services/api";
import type { RealtimeMetrics } from "./types";
import ProductViewsChart from "./components/ProductViewsChart";
import HistoricalChart from "./components/HistoricalChart";
import {
  startSimulation,
  stopSimulation,
} from "./simulation/frontendSimulator";

function App() {
  const [metrics, setMetrics] = useState<RealtimeMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [simulationActive, setSimulationActive] = useState<boolean>(false);
  const [showAbout, setShowAbout] = useState<boolean>(false);

  useEffect(() => {
    const getMetrics = async () => {
      try {
        const data = await fetchRealtimeMetrics();
        setMetrics(data);
      } catch (err) {
        setError("Could not fetch real-time metrics.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    getMetrics();
    const interval = setInterval(getMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleProductClick = (productId: string) => {
    setSelectedProduct(productId);
  };

  const handleStartSimulation = () => {
    startSimulation();
    setSimulationActive(true);
  };

  const handleStopSimulation = () => {
    stopSimulation();
    setSimulationActive(false);
  };

  const handleToggleAbout = () => {
    setShowAbout((prev) => !prev);
  };

  const handleCloseAbout = () => {
    setShowAbout(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-400">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-2 border-slate-800"></div>
          <div className="animate-spin rounded-full h-16 w-16 border-2 border-t-emerald-500 absolute top-0 left-0"></div>
        </div>
        <p className="text-lg font-medium mt-6 text-slate-300">
          Loading analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950">
        <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-8 max-w-md text-center">
          <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-red-300 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen">
      <header className="sticky top-0 z-10 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-50 mb-2">
                Analytics Dashboard
              </h1>
              <p className="text-slate-400 text-sm">
                Real-time e-commerce insights
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className="group relative overflow-hidden bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 px-6 py-2.5 rounded-xl font-medium text-white disabled:text-slate-400 transition-all duration-200 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 disabled:shadow-none"
                onClick={handleStartSimulation}
                disabled={simulationActive}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      simulationActive
                        ? "bg-emerald-300 animate-pulse"
                        : "bg-white/70"
                    }`}
                  ></div>
                  Start Simulation
                </span>
              </button>

              <button
                className="group relative overflow-hidden bg-slate-700 hover:bg-red-600 disabled:bg-slate-800 px-6 py-2.5 rounded-xl font-medium text-slate-200 hover:text-white disabled:text-slate-500 transition-all duration-200 border border-slate-600 hover:border-red-500 disabled:border-slate-700"
                onClick={handleStopSimulation}
                disabled={!simulationActive}
              >
                Stop Simulation
              </button>

              <button
                className="bg-slate-800/50 hover:bg-slate-700 px-6 py-2.5 rounded-xl font-medium text-slate-300 hover:text-slate-100 transition-all duration-200 border border-slate-700 hover:border-slate-600"
                onClick={handleToggleAbout}
              >
                Info
              </button>
            </div>
          </div>
        </div>
      </header>

      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={handleCloseAbout}
          />

          {/* Modal Content */}
          <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 fade-in duration-200">
            {/* Close Button */}
            <button
              onClick={handleCloseAbout}
              className="absolute top-6 right-6 w-8 h-8 bg-slate-800/50 hover:bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 transition-all duration-200 border border-slate-700 hover:border-slate-600"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-slate-100">
                About This Dashboard
              </h2>
            </div>

            <div className="prose prose-slate prose-invert max-w-none">
              <p className="text-slate-300 leading-relaxed mb-6">
                This real-time analytics dashboard visualizes e-commerce metrics
                from a distributed, event-driven backend. Built with React and
                TypeScript, it demonstrates modern frontend architecture and
                real-time data visualization.
              </p>

              <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                Frontend Architecture
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 bg-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-200 mb-1">
                        Real-time Data Fetching
                      </h4>
                      <p className="text-sm text-slate-400">
                        Polls backend API every 5 seconds for live metrics
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-6 h-6 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-200 mb-1">
                        State Management
                      </h4>
                      <p className="text-sm text-slate-400">
                        React hooks for metrics, loading, and user interactions
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 bg-purple-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-200 mb-1">
                        Interactive Visualization
                      </h4>
                      <p className="text-sm text-slate-400">
                        Dynamic charts and KPIs with user interaction
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-6 h-6 bg-orange-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-200 mb-1">
                        Type Safety
                      </h4>
                      <p className="text-sm text-slate-400">
                        Full TypeScript implementation for robust development
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-slate-900/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wide">
                Total Views
              </h3>
              <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-3xl lg:text-4xl font-bold text-slate-50 group-hover:text-blue-400 transition-colors duration-300">
              {metrics.total_views.toLocaleString()}
            </p>
          </div>

          <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-slate-900/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wide">
                Total Revenue
              </h3>
              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
            </div>
            <p className="text-3xl lg:text-4xl font-bold text-slate-50 group-hover:text-emerald-400 transition-colors duration-300">
              $
              {metrics.total_revenue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>

          <div className="group bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-slate-900/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wide">
                Total Purchases
              </h3>
              <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
            </div>
            <p className="text-3xl lg:text-4xl font-bold text-slate-50 group-hover:text-purple-400 transition-colors duration-300">
              {metrics.total_purchases.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 sticky top-32">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-100">
                  Top Products
                </h2>
              </div>

              <div className="space-y-2">
                {metrics.top_products.length > 0 ? (
                  metrics.top_products.map((product, index) => (
                    <button
                      key={product.product_id}
                      onClick={() => handleProductClick(product.product_id)}
                      className={`w-full text-left p-4 rounded-xl transition-all duration-200 group ${
                        selectedProduct === product.product_id
                          ? "bg-orange-500/20 border border-orange-500/30 text-orange-100"
                          : "hover:bg-slate-800/50 border border-transparent hover:border-slate-700/50 text-slate-300 hover:text-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                              selectedProduct === product.product_id
                                ? "bg-orange-500/20 text-orange-300"
                                : "bg-slate-700 text-slate-400 group-hover:bg-slate-600 group-hover:text-slate-300"
                            }`}
                          >
                            {index + 1}
                          </div>
                          {/* Use product.name instead of product.product_id */}
                          <span className="font-medium">{product.name}</span>
                        </div>
                        <span className="text-sm font-medium">
                          {product.views.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg
                        className="w-6 h-6 text-slate-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-500 text-sm">
                      No product data available
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>

          <main className="lg:col-span-3 space-y-8">
            <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-100">
                  Product Views Overview
                </h2>
              </div>

              <div className="min-h-[300px] flex items-center justify-center">
                {metrics.top_products.length > 0 ? (
                  <ProductViewsChart data={metrics.top_products} />
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-8 h-8 text-slate-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-400">No chart data available</p>
                    <p className="text-slate-500 text-sm mt-1">
                      Start the simulation to generate data
                    </p>
                  </div>
                )}
              </div>
            </div>

            {selectedProduct && (
              <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/40 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-100">
                    {/* Use product name in the title */}
                    {metrics.top_products.find(
                      (p) => p.product_id === selectedProduct
                    )?.name || `Product ${selectedProduct}`}{" "}
                    - Historical Data
                  </h2>
                </div>

                <div className="min-h-[300px]">
                  <HistoricalChart
                    productId={Number.parseInt(selectedProduct)}
                  />
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
