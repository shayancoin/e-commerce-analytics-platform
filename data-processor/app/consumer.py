from .database import create_tables, EventLog, Session
from time import sleep
import redis
import pika
import json

REDIS_HOST = "redis"

def create_redis_connection():
    max_tries = 3
    current_tries = 0
    while current_tries < max_tries:
        try:
            r = redis.Redis(host=REDIS_HOST, port=6379, db=0, decode_responses=True)
            r.ping()
            print("Connected to Redis successfully!")
            return r
        except redis.exceptions.ConnectionError as e:
            current_tries += 1
            print(f"Could not connect to Redis: {e}. Retrying...")
            sleep(5)
    return None

def process_event(event_data, r):
    """
    Processes an event by storing it in both Redis and PostgreSQL.
    """
    print(f"Processing event: {event_data}")
    event = json.loads(event_data)

    # 1. Update real-time metrics in Redis
    if r:
        if event["event_type"] == "product_viewed":
            r.incr("total_product_views")
            r.incr(f"product_views:{event['payload']['product_id']}")
            r.set(f"product_name:{event['payload']['product_id']}", event['payload']['product_name'])
        elif event["event_type"] == "purchase_completed":
            r.incr("total_purchases")
            # Assuming payload contains 'transaction_value'
            transaction_value = event["payload"].get("transaction_value", 0)
            r.incrbyfloat("total_revenue", transaction_value)
    else:
        print("Redis connection not available, skipping real-time metrics update.")

    # 2. Store the raw event in PostgreSQL for historical analysis
    session = Session()
    try:
        new_event = EventLog(
            event_type=event["event_type"],
            user_id=event["user_id"],
            timestamp=event["timestamp"],
            payload=event["payload"],
        )
        session.add(new_event)
        session.commit()
    except Exception as e:
        session.rollback()
        print(f"Failed to log event: {e}")
    finally:
        session.close()

def callback(ch, method, properties, body, r):
    """
    Callback function that gets called when a message is received.
    """
    event_data = body.decode()
    process_event(event_data, r)
    # Acknowledge the message so it's removed from the queue
    ch.basic_ack(delivery_tag=method.delivery_tag)

def start_consuming(r):
    """
    Connects to RabbitMQ and starts consuming messages.
    """
    try:
        connection = pika.BlockingConnection(pika.ConnectionParameters(host="rabbitmq"))
        channel = connection.channel()
        channel.queue_declare(queue="events")

        # Basic Quality of Servic:  only send one message to a worker at a time in this case
        channel.basic_qos(prefetch_count=1)

        print(" [*] Waiting for messages. To exit press CTRL+C")
        channel.basic_consume(
            queue="events",
            # Lambda function correctly passes all arguments to the callback
            on_message_callback=lambda ch, method, properties, body: callback(
                ch, method, properties, body, r
            ),
        )
        channel.start_consuming()
    except pika.exceptions.AMQPConnectionError as e:
        print(f"Could not connect to RabbitMQ: {e}")
        print("Retrying in 5 seconds...")
        sleep(5)
        start_consuming(r)

if __name__ == "__main__":
    create_tables()
    redis_connection = create_redis_connection()
    if redis_connection:
        start_consuming(redis_connection)
    else:
        print("Failed to connect to Redis. Exiting...")