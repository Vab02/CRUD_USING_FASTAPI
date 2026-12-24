from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os

db_url = os.environ["DATABASE_URL"]
engine = create_engine(db_url)
session = sessionmaker(autoflush=False, autocommit=False, bind=engine)