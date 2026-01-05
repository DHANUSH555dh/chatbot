from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime

Base = declarative_base()

class ChatRecord(Base):
    __tablename__ = 'chats'
    id = Column(Integer, primary_key=True)
    user_message = Column(String, nullable=False)
    sentiment_label = Column(String, nullable=False)
    emotion = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)


def get_engine(db_url='sqlite:///chats.db'):
    return create_engine(db_url, echo=False)

def get_session(db_url='sqlite:///chats.db'):
    engine = get_engine(db_url)
    Session = sessionmaker(bind=engine)
    return Session(), engine

def init_db(db_url='sqlite:///chats.db'):
    session, engine = get_session(db_url)
    Base.metadata.create_all(engine)
    return session
