from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from .producer import RabbitMQProducer
from pydantic import BaseModel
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
# Initialize RabbitMQ producer
producer = RabbitMQProducer()

# Pydantic model for event data validation
class Event(BaseModel):
    event_type: str
    user_id: str
    timestamp: str
    payload: dict

@app.post("/events")
async def ingest_event(event: Event):
    try:
        # Convert Pydantic model to a JSON string
        event_json = json.dumps(event.model_dump())
        # Publish the JSON string to the 'events' queue
        producer.publish_event(event_json.encode('utf-8'))
        return {"status": "success", "message": "Event received and queued."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))