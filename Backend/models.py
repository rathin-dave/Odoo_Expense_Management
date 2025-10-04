from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database connection
DATABASE_URL = "postgresql://postgres:1234@localhost:5432/expense_manager"
engine = create_engine(DATABASE_URL)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    userid = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    role = Column(String)
    password = Column(String)
    country = Column(String)
    currency = Column(String)
    isactive = Column(Boolean, default=True)
    isdelete = Column(Boolean, default=False)
    createdat = Column(DateTime, default=func.now())
    updatedat = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationship with Expense
    expenses = relationship("Expense", back_populates="user")

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    userid = Column(Integer, ForeignKey("users.userid"))
    amount = Column(Float)
    description = Column(String, nullable=True)
    date = Column(DateTime, default=func.now())
    status = Column(String)
    isactive = Column(Boolean, default=True)
    isdelete = Column(Boolean, default=False)
    createdat = Column(DateTime, default=func.now())
    updatedat = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationship with User
    user = relationship("User", back_populates="expenses")