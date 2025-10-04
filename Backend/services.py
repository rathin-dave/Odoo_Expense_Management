from sqlalchemy.orm import Session, sessionmaker
from models import engine, User, Expense
from schemas import UserCreate, UserUpdate, ExpenseCreate, ExpenseUpdate, LoginResponse
from typing import List, Optional
from datetime import datetime

# Login service
def login_user(db: Session, email: str, password: str) -> LoginResponse:
    user = db.query(User).filter(User.email == email, User.isdelete == False).first()
    
    if not user:
        return LoginResponse(success=False, message="User not found")
    
    if password != user.password:
        return LoginResponse(success=False, message="Incorrect password")
    
    if not user.isactive:
        return LoginResponse(success=False, message="User account is inactive")
    
    return LoginResponse(success=True, message="Login successful", role=user.role)

# Database session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# User services
def create_user(db: Session, user: UserCreate):
    db_user = User(
        name=user.name,
        email=user.email,
        role=user.role,
        password=user.password,
        country=user.country,
        currency=user.currency,
        isactive=True,
        isdelete=False
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

import requests

def get_country_currency(country_name: str) -> str:
    """Get currency code for a country using external API"""
    try:
        response = requests.get("https://restcountries.com/v3.1/all?fields=name,currencies")
        if response.status_code == 200:
            countries = response.json()
            for country in countries:
                if country_name.lower() in country["name"]["common"].lower():
                    # Get the first currency code
                    currency_codes = list(country["currencies"].keys())
                    if currency_codes:
                        return currency_codes[0]
        return "USD"  # Default to USD if not found
    except Exception as e:
        print(f"Error fetching currency: {e}")
        return "USD"  # Default to USD on error

def create_custom_user(db: Session, name: str, email: str, role: str, country: str, manager: Optional[str] = None):
    """Create a user with custom parameters and lookup currency"""
    # Get currency for the country
    currency = get_country_currency(country)
    
    # Create user with default password
    db_user = User(
        name=name,
        email=email,
        role=role,
        password="Test@123",  # Default password
        country=country,
        currency=currency,
        isactive=True,
        isdelete=False
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def reset_password(db: Session, email: str) -> bool:
    """Reset user password to default"""
    user = get_user_by_email(db, email)
    if not user:
        return False
    
    user.password = "Test@123"
    user.updatedat = datetime.now()
    db.commit()
    return True

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(User).filter(User.isdelete == False).offset(skip).limit(limit).all()

def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.userid == user_id, User.isdelete == False).first()

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email, User.isdelete == False).first()

def update_user(db: Session, user_id: int, user: UserUpdate):
    db_user = db.query(User).filter(User.userid == user_id, User.isdelete == False).first()
    if db_user is None:
        return None
    
    update_data = user.dict(exclude_unset=True)
    if "password" in update_data and update_data["password"]:
        update_data["password"] = pwd_context.hash(update_data["password"])
    
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db_user.updatedat = datetime.now()
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int):
    db_user = db.query(User).filter(User.userid == user_id, User.isdelete == False).first()
    if db_user is None:
        return False
    
    db_user.isdelete = True
    db_user.updatedat = datetime.now()
    db.commit()
    return True

# Expense services
def create_expense(db: Session, expense: ExpenseCreate):
    db_expense = Expense(
        userid=expense.userid,
        amount=expense.amount,
        description=expense.description,
        status=expense.status,
        date=expense.date or datetime.now(),
        isactive=True,
        isdelete=False
    )
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

def get_expenses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Expense).filter(Expense.isdelete == False).offset(skip).limit(limit).all()

def get_user_expenses(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(Expense).filter(
        Expense.userid == user_id,
        Expense.isdelete == False
    ).offset(skip).limit(limit).all()

def get_expense(db: Session, expense_id: int):
    return db.query(Expense).filter(Expense.id == expense_id, Expense.isdelete == False).first()

def update_expense(db: Session, expense_id: int, expense: ExpenseUpdate):
    db_expense = db.query(Expense).filter(Expense.id == expense_id, Expense.isdelete == False).first()
    if db_expense is None:
        return None
    
    update_data = expense.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_expense, key, value)
    
    db_expense.updatedat = datetime.now()
    db.commit()
    db.refresh(db_expense)
    return db_expense

def delete_expense(db: Session, expense_id: int):
    db_expense = db.query(Expense).filter(Expense.id == expense_id, Expense.isdelete == False).first()
    if db_expense is None:
        return False
    
    db_expense.isdelete = True
    db_expense.updatedat = datetime.now()
    db.commit()
    return True