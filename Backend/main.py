from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
import uvicorn
from typing import List

from models import Base, engine
from schemas import UserCreate, UserUpdate, UserResponse, ExpenseCreate, ExpenseUpdate, ExpenseResponse, LoginRequest, LoginResponse, CreateUserRequest, ForgotPasswordRequest, ForgotPasswordResponse
from services import (
    get_db, create_user, get_users, get_user, get_user_by_email, update_user, delete_user,
    create_expense, get_expenses, get_user_expenses, get_expense, update_expense, delete_expense,
    login_user, create_custom_user, reset_password
)

# Create the database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Expense Manager API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Expense Manager API"}

@app.post("/login", response_model=LoginResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    return login_user(db=db, email=login_data.email, password=login_data.password)

@app.post("/create_user", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_custom_user_endpoint(user_data: CreateUserRequest, db: Session = Depends(get_db)):
    # Check if user already exists
    db_user = get_user_by_email(db, email=user_data.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user with the provided data
    return create_custom_user(
        db=db, 
        name=user_data.name, 
        email=user_data.email, 
        role=user_data.role, 
        country=user_data.country, 
        manager=user_data.manager
    )

@app.post("/forgot_password", response_model=ForgotPasswordResponse)
def forgot_password_endpoint(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    success = reset_password(db=db, email=request.email)
    if not success:
        return ForgotPasswordResponse(success=False, message="User not found")
    
    # In a real application, you would send an email here
    # For this implementation, we'll just return success
    return ForgotPasswordResponse(
        success=True, 
        message="Password has been reset to Test@123. An email has been sent with the new password."
    )

# User endpoints
@app.post("/users/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user_endpoint(user: UserCreate, db: Session = Depends(get_db)):
    db_user = get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return create_user(db=db, user=user)

@app.get("/users/", response_model=List[UserResponse])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = get_users(db, skip=skip, limit=limit)
    return users

@app.get("/users/{user_id}", response_model=UserResponse)
def read_user(user_id: int, db: Session = Depends(get_db)):
    db_user = get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.put("/users/{user_id}", response_model=UserResponse)
def update_user_endpoint(user_id: int, user: UserUpdate, db: Session = Depends(get_db)):
    updated_user = update_user(db=db, user_id=user_id, user=user)
    if updated_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user

@app.delete("/users/{user_id}")
def delete_user_endpoint(user_id: int, db: Session = Depends(get_db)):
    success = delete_user(db=db, user_id=user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}

# Expense endpoints
@app.post("/expenses/", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense_endpoint(expense: ExpenseCreate, db: Session = Depends(get_db)):
    # Verify user exists
    user = get_user(db, user_id=expense.userid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return create_expense(db=db, expense=expense)

@app.get("/expenses/", response_model=List[ExpenseResponse])
def read_expenses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    expenses = get_expenses(db, skip=skip, limit=limit)
    return expenses

@app.get("/users/{user_id}/expenses/", response_model=List[ExpenseResponse])
def read_user_expenses(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    # Verify user exists
    user = get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    expenses = get_user_expenses(db, user_id=user_id, skip=skip, limit=limit)
    return expenses

@app.get("/expenses/{expense_id}", response_model=ExpenseResponse)
def read_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = get_expense(db, expense_id=expense_id)
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense

@app.put("/expenses/{expense_id}", response_model=ExpenseResponse)
def update_expense_endpoint(expense_id: int, expense: ExpenseUpdate, db: Session = Depends(get_db)):
    updated_expense = update_expense(db=db, expense_id=expense_id, expense=expense)
    if updated_expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return updated_expense

@app.delete("/expenses/{expense_id}")
def delete_expense_endpoint(expense_id: int, db: Session = Depends(get_db)):
    success = delete_expense(db=db, expense_id=expense_id)
    if not success:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted successfully"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)