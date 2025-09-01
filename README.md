### **Real-Time E-commerce Analytics Dashboard** 📈📊

This project is an event-driven, microservices-based analytics dashboard that processes and visualizes real-time user data from a simulated e-commerce store. It is built to be resilient, scalable, and modular, showcasing a complete, enterprise-level system.

> **![diagram](/assests/diagram.png)**

---

### **What This Project Does** ✅

- **Asynchronous Event Processing**: An API Gateway accepts events (like product views and purchases) and publishes them to a message queue. This decouples the frontend from the backend's heavy lifting.
- **Data Aggregation**: A dedicated consumer service pulls events from the queue and updates a real-time cache (Redis) with key metrics while simultaneously logging every event to a durable database (PostgreSQL) for historical analysis.
- **Dynamic Data Visualization**: A frontend dashboard, built with React and TypeScript, polls a Reporting API to display live and historical data using interactive charts.
- **Frontend-Driven Simulation**: A built-in simulation allows users to trigger a flood of events directly from the dashboard, providing a tangible demonstration of the entire data pipeline in action.

---

### **Tech Stack** 🧰

- **Backend**: Python, FastAPI, Pika
- **Frontend**: React, TypeScript, Tailwind CSS
- **Messaging**: RabbitMQ
- **Databases**: Redis (real-time cache), PostgreSQL (historical data)
- **Orchestration**: Docker, Docker Compose
- **ORM**: SQLAlchemy

---

### **Quick Start (Dev)** ⚙️

1.  **Clone the repository**:
    `git clone <your-repo-url>`
2.  **Navigate to the project root**:
    `cd e-commerce-analytics`
3.  **Start all services with Docker Compose**:
    `docker-compose up --build -d`
4.  **Run the frontend**:
    `cd frontend && npm install && npm run dev`
5.  **Observe the dashboard**:
    Open your browser to `http://localhost:5173` and click the "Start Simulation" button to begin generating data.

---

### **Deploy** 🚀

The project is designed for seamless deployment.

- Simply run `docker-compose up --build -d` on your production server.
- Configure a reverse proxy (like Nginx) to route traffic to the `api-gateway` and `reporting-api` containers.

---

### **Configuration & Bindings** 🔗

All services are configured via `docker-compose.yml`, which handles port bindings and network setup.

- **`api-gateway`**: Exposes port `8000`.
- **`reporting-api`**: Exposes port `8001`.
- **Databases**: `rabbitmq`, `redis`, and `postgres_db` are configured on a shared network and communicate via their service names.

---

### **Endpoint** 🛣️

- **POST `/events`**: The API Gateway endpoint for ingesting new events.
  - Body: `{ event_type: string, user_id: string, timestamp: string, payload: object }`
  - Returns: `{"status": "success", "message": "Event received and queued."}`
- **GET `/metrics/realtime`**: The Reporting API endpoint for fetching live metrics from Redis.
- **GET `/metrics/historical/product_views?product_id={id}`**: The Reporting API endpoint for fetching historical data from PostgreSQL.

---

### **What I learned building this** 📝

- **RabbitMQ**: Working with a message broker to implement a reliable, event-driven architecture, including concepts like queues and consumer acknowledgements.
- **Docker & Docker Compose**: Orchestrating a multi-service application with Docker, ensuring portability and a consistent development environment.
- **Python/FastAPI**: Building high-performance, modular backend services and designing clean, well-documented APIs.
- **React/TypeScript**: Creating a type-safe, interactive, and responsive frontend dashboard that consumes and visualizes real-time data streams.
- **Microservices Design**: Implementing key principles like service decoupling, fault tolerance, and polyglot persistence to build a robust system.
