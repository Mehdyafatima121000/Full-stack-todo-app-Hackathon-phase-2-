# Implementation Logic: User Isolation with JWT Verification and User ID Filtering

## Overview
This document outlines the implementation logic for user isolation in the Todo application, focusing on JWT verification and user_id filtering mechanisms.

## JWT Verification Implementation

### Security Setup
- Secret key stored in environment variable (default: "your-secret-key-here")
- Algorithm: HS256
- Token expiration: 30 minutes

### JWT Token Utilities
- `verify_password(plain_password, hashed_password)`: Uses bcrypt to verify password
- `get_password_hash(password)`: Creates a bcrypt hash of the password
- `create_access_token(data, expires_delta)`: Creates a JWT token with expiration

### JWT Token Verification Function
```python
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except InvalidTokenError:
        raise credentials_exception

    # Get user from database
    with Session(engine) as session:
        user = session.get(User, user_id)
        if user is None:
            raise credentials_exception
        return user
```

## User ID Filtering Implementation

### Task Creation
- When creating a task, the system automatically assigns the authenticated user's ID to the task
- `task.user_id = current_user.id`

### Task Retrieval
- When reading tasks, the system filters to only return tasks belonging to the current user
- Query: `select(Task).where(Task.user_id == current_user.id)`

### Task Updates
- When updating a task, the system ensures the task belongs to the current user
- Query: `select(Task).where(Task.id == task_id).where(Task.user_id == current_user.id)`
- If the task doesn't exist or doesn't belong to the user, a 404 error is raised

### Task Deletion
- When deleting a task, the system ensures the task belongs to the current user
- Query: `select(Task).where(Task.id == task_id).where(Task.user_id == current_user.id)`
- If the task doesn't exist or doesn't belong to the user, a 404 error is raised

## API Endpoints with User Isolation
- `/tasks/` POST: Creates tasks with current user's ID
- `/tasks/` GET: Retrieves only tasks belonging to current user
- `/tasks/{task_id}` PATCH: Updates only tasks belonging to current user
- `/tasks/{task_id}` DELETE: Deletes only tasks belonging to current user

## Authentication Endpoints
- `/auth/register`: Creates new user with hashed password
- `/auth/login`: Authenticates user and returns JWT token