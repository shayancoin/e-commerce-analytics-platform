from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session as DBSession
from fastapi import FastAPI, HTTPException
from .database import Session, EventLog
from sqlalchemy import cast, String
import redis
import json

# Initialize FastAPI app
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Redis connection
try:
    r = redis.Redis(host="redis", port=6379, db=0, decode_responses=True)
    r.ping()
    print("Connected to Redis for reporting.")
except redis.exceptions.ConnectionError as e:
    print(f"Could not connect to Redis: {e}")
    r = None

@app.get("/metrics/realtime")
async def get_realtime_metrics():
    if not r:
        raise HTTPException(status_code=503, detail="Redis service is unavailable.")

    # Get real-time metrics from Redis
    try:
        total_views = int(r.get("total_product_views") or 0)
        total_purchases = int(r.get("total_purchases") or 0)
        total_revenue = float(r.get("total_revenue") or 0)

        # Get top 5 viewed products from Redis
        product_keys = r.keys("product_views:*")
        top_products = []
        if product_keys:
            pipeline = r.pipeline()
            for key in product_keys:
                pipeline.get(key)
                # Add this line to fetch the product name
                product_id = key.split(":")[1]
                pipeline.get(f"product_name:{product_id}")
            
            # Execute the pipeline to get both view counts and names
            results = pipeline.execute()

            # Pair product IDs, names, and view counts
            product_data = []
            for i, key in enumerate(product_keys):
                product_id = key.split(":")[1]
                # The view count is at index 2*i
                count = int(results[2 * i] or 0)
                # The product name is at index 2*i + 1
                name = results[2 * i + 1] if results[2 * i + 1] else None # <-- This line is changed
                product_data.append({"product_id": product_id, "name": name, "views": count})

            top_products = sorted(product_data, key=lambda x: x["views"], reverse=True)[:5]

        return {
            "total_views": total_views,
            "total_purchases": total_purchases,
            "total_revenue": total_revenue,
            "top_products": top_products,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/metrics/historical/product_views")
async def get_historical_product_views(product_id: int):
    session: DBSession = Session()
    try:
        # Query PostgreSQL for historical product view data
        query = (
            session.query(EventLog)
            .filter(
                EventLog.event_type == "product_viewed",
                cast(EventLog.payload["product_id"], String) == str(product_id),
            )
            .all()
        )

        data = [
            {"timestamp": item.timestamp, "user_id": item.user_id} for item in query
        ]

        return {"product_id": product_id, "historical_data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        session.close()
