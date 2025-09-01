// src/simulation/frontendSimulator.ts
import type { Event } from "../types";

// In a real app, this URL would be from a config file
const API_GATEWAY_URL = "http://172.31.44.214:8000/events";

// Global variable to store the interval ID
let simulationIntervalId: number | null = null;

const userIds = ["user_A", "user_B", "user_C"];
const products = [
  { id: 1, name: "Laptop", price: 1200 },
  { id: 2, name: "Mouse", price: 25 },
  { id: 3, name: "Keyboard", price: 75 },
];

const sendEvent = async (event: Event) => {
  try {
    const response = await fetch(API_GATEWAY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });
    if (!response.ok) {
      throw new Error("Failed to send event");
    }
    console.log(`Successfully sent event: ${event.event_type}`);
  } catch (error) {
    console.error("Simulation error:", error);
  }
};

export const startSimulation = () => {
  if (simulationIntervalId !== null) {
    console.log("Simulation is already running.");
    return;
  }
  console.log("Starting frontend simulation...");
  simulationIntervalId = setInterval(() => {
    const randomUser = userIds[Math.floor(Math.random() * userIds.length)];
    const randomProduct = products[Math.floor(Math.random() * products.length)];

    // Simulate a product view event
    sendEvent({
      event_type: "product_viewed",
      user_id: randomUser,
      timestamp: String(Math.floor(Date.now() / 1000)),
      payload: {
        product_id: randomProduct.id,
        product_name: randomProduct.name,
      },
    });

    // Simulate a purchase 10% of the time
    if (Math.random() < 0.1) {
      sendEvent({
        event_type: "purchase_completed",
        user_id: randomUser,
        timestamp: String(Math.floor(Date.now() / 1000)),
        payload: {
          order_id: `ORD-${Date.now()}`,
          transaction_value: randomProduct.price,
        },
      });
    }
  }, 2000) as unknown as number;
};

export const stopSimulation = () => {
  if (simulationIntervalId !== null) {
    clearInterval(simulationIntervalId);
    simulationIntervalId = null;
    console.log("Simulation stopped.");
  } else {
    console.log("No simulation is currently running.");
  }
};
