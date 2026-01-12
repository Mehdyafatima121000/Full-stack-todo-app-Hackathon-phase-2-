import os
from typing import Annotated, Optional
from datetime import datetime, timedelta
from fastapi import Depends, FastAPI, HTTPException, status, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from jwt.exceptions import InvalidTokenError
from pydantic import BaseModel
from typing import List
from fastapi.security import OAuth2PasswordRequestForm
from bson import ObjectId
from pydantic import Field as PydanticField
from pymongo import MongoClient
from passlib.context import CryptContext

# Import CORS middleware first
from fastapi.middleware.cors import CORSMiddleware

# Security setup - using environment variables
SECRET_KEY = os.environ.get('JWT_SECRET', 'fallback-secret-key-for-development')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password):
    return pwd_context.hash(password)


security = HTTPBearer()

# MongoDB setup
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')
# Configure MongoClient for serverless environments
client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,  # 5 second timeout
    connectTimeoutMS=5000,
    maxPoolSize=10,
    retryWrites=True
)
db = client.todo_app

# Collections
users_collection = db.users
tasks_collection = db.tasks


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def get_current_user_from_token(token: str):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except InvalidTokenError:
        raise credentials_exception

    # Get user from database
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise credentials_exception
    return user


# Create the FastAPI app
app = FastAPI()

# Enable CORS - allowing requests from Vercel production domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-frontend-domain.vercel.app",  # Replace with your actual Vercel frontend domain
        "http://localhost:3000",  # For local development
        "http://localhost:3001",  # Alternative local dev port
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Dependency to get current user
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    return get_current_user_from_token(credentials.credentials)


CurrentUser = Annotated[dict, Depends(get_current_user)]

# Pydantic models
class UserBase(BaseModel):
    email: str


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: str
    is_active: bool = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_completed: bool = False


class Task(TaskBase):
    id: str
    user_id: str


class TaskUpdate(TaskBase):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None


# API Routes
@app.post("/api/tasks/", response_model=Task)
def create_task(task: TaskBase, current_user: CurrentUser):
    # Create the task document
    task_doc = {
        "title": task.title,
        "description": task.description,
        "is_completed": task.is_completed,
        "user_id": str(current_user["_id"])
    }

    # Insert the task into the database
    result = tasks_collection.insert_one(task_doc)
    task_doc["id"] = str(result.inserted_id)
    task_doc["user_id"] = str(current_user["_id"])

    return task_doc


@app.get("/api/tasks/", response_model=List[Task])
def read_tasks(current_user: CurrentUser):
    # Find tasks for the current user
    user_tasks = tasks_collection.find({"user_id": str(current_user["_id"])})
    tasks = []
    for task in user_tasks:
        task["id"] = str(task["_id"])
        del task["_id"]
        tasks.append(task)
    return tasks


@app.patch("/api/tasks/{task_id}", response_model=Task)
def update_task(task_id: str, task_update: TaskUpdate, current_user: CurrentUser):
    # Check if task exists and belongs to the current user
    task = tasks_collection.find_one({
        "_id": ObjectId(task_id),
        "user_id": str(current_user["_id"])
    })

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or not authorized"
        )

    # Prepare update data
    update_data = {}
    for field, value in task_update.dict(exclude_unset=True).items():
        if value is not None:
            update_data[field] = value

    # Update the task
    tasks_collection.update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_data}
    )

    # Return updated task
    updated_task = tasks_collection.find_one({"_id": ObjectId(task_id)})
    updated_task["id"] = str(updated_task["_id"])
    del updated_task["_id"]

    return updated_task


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: str, current_user: CurrentUser):
    # Check if task exists and belongs to the current user
    task = tasks_collection.find_one({
        "_id": ObjectId(task_id),
        "user_id": str(current_user["_id"])
    })

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found or not authorized"
        )

    # Delete the task
    tasks_collection.delete_one({"_id": ObjectId(task_id)})

    return {"message": "Task deleted successfully"}


# User authentication endpoints
@app.post("/api/auth/register", response_model=Token)
def register(user: UserCreate):
    # Check if user already exists
    existing_user = users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create new user
    hashed_password = get_password_hash(user.password)
    user_doc = {
        "email": user.email,
        "hashed_password": hashed_password,
        "is_active": True
    }

    result = users_collection.insert_one(user_doc)
    user_doc["id"] = str(result.inserted_id)

    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(result.inserted_id)}, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/api/auth/login", response_model=Token)
def login(username: str = Form(...), password: str = Form(...)):
    # Find user by email
    user = users_collection.find_one({"email": username})

    if not user or not verify_password(password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user["_id"])}, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/api/token", response_model=Token)
def login_token(form_data: OAuth2PasswordRequestForm = Depends()):
    # Find user by email
    user = users_collection.find_one({"email": form_data.username})

    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user["_id"])}, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


# Root endpoint
@app.get("/")
def read_root():
    return {"message": "Todo App API is running!"}


# Health check endpoint
@app.get("/health")
def health_check():
    return {"status": "healthy"}