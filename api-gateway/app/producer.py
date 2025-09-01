from pika.exceptions import AMQPConnectionError, ConnectionClosedByBroker
import pika
import time

class RabbitMQProducer:
    def __init__(self, host="rabbitmq"):
        self.host = host
        self.connection = None
        self.channel = None
        self.connect()

    def connect(self):
        """Establishes a connection to RabbitMQ with retry logic."""
        retries = 0
        max_retries = 10
        while retries < max_retries:
            try:
                print(f"Attempting to connect to RabbitMQ at {self.host}...")
                self.connection = pika.BlockingConnection(pika.ConnectionParameters(host=self.host))
                self.channel = self.connection.channel()
                self.channel.queue_declare(queue="events")
                print("Connection to RabbitMQ established successfully.")
                return
            except AMQPConnectionError as e:
                retries += 1
                wait_time = 2 ** retries
                print(f"Connection failed: {e}. Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
        raise RuntimeError("Failed to connect to RabbitMQ after multiple retries.")

    def publish_event(self, event_data):
        """Publishes an event with a connection check."""
        try:
            if not self.connection or self.connection.is_closed:
                print("Connection is closed. Reconnecting...")
                self.connect()
            self.channel.basic_publish(exchange="", routing_key="events", body=event_data)
            print(f" [x] Sent event: {event_data.decode()}")
        except ConnectionClosedByBroker:
            # Handle the case where the connection drops mid-publish
            print("Connection was unexpectedly closed. Reconnecting and retrying publish...")
            self.connect()
            self.channel.basic_publish(exchange="", routing_key="events", body=event_data)
            print(" [x] Sent event after reconnect: {event_data.decode()}")
        except Exception as e:
            print(f"An error occurred while publishing: {e}")
            raise

    def close(self):
        if self.connection and self.connection.is_open:
            self.connection.close()