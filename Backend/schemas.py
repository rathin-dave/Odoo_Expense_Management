from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# Login schemas
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    success: bool
    message: str
    role: Optional[str] = None
    
# Custom user creation schema
class CreateUserRequest(BaseModel):
    name: str
    email: EmailStr
    role: str
    country: str
    manager: Optional[str] = None
    
class ForgotPasswordRequest(BaseModel):
    email: EmailStr
    
class ForgotPasswordResponse(BaseModel):
    success: bool
    message: str

# User schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str
    country: str
    currency: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    country: Optional[str] = None
    currency: Optional[str] = None
    password: Optional[str] = None
    isactive: Optional[bool] = None

class UserResponse(UserBase):
    userid: int
    isactive: bool
    createdat: datetime
    updatedat: datetime
    
    class Config:
        orm_mode = True

# Expense schemas
class ExpenseBase(BaseModel):
    userid: int
    amount: float
    description: Optional[str] = None
    status: str

class ExpenseCreate(ExpenseBase):
    date: Optional[datetime] = None

class ExpenseUpdate(BaseModel):
    amount: Optional[float] = None
    description: Optional[str] = None
    status: Optional[str] = None
    date: Optional[datetime] = None
    isactive: Optional[bool] = None

class ExpenseResponse(ExpenseBase):
    id: int
    date: datetime
    isactive: bool
    createdat: datetime
    updatedat: datetime
    
    class Config:
        orm_mode = True