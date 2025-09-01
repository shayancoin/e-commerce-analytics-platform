# db.py
from sqlalchemy import create_engine, Column, String, JSON, BigInteger,Double
from sqlalchemy.orm import sessionmaker, declarative_base

# Database connection details from environment variables or a config file
POSTGRES_USER = 'user'
POSTGRES_PASSWORD = 'password'
POSTGRES_DB = 'analytics_db'
POSTGRES_HOST = 'postgres_db'
POSTGRES_PORT = 5432

engine = create_engine(
    f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"
)

# Create a base class for the ORM models
Base = declarative_base()

class EventLog(Base):
    __tablename__ = 'events_log'
    id = Column(BigInteger, primary_key=True)
    event_type = Column(String)
    user_id = Column(String)
    timestamp = Column(Double) 
    payload = Column(JSON)

Session = sessionmaker(bind=engine)

def create_tables():
    """
    Creates all tables defined in the ORM models.
    """
    Base.metadata.create_all(engine)