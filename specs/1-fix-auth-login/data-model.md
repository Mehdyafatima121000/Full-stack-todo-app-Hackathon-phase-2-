# Data Model: Todo App with Authentication

## Entities

### User
- **id**: Integer (Primary Key)
- **email**: String (Unique, Required)
- **hashed_password**: String (Required)
- **is_active**: Boolean (Default: true)
- **created_at**: DateTime (Optional, Auto-generated)
- **updated_at**: DateTime (Optional, Auto-generated)

### Task
- **id**: Integer (Primary Key)
- **title**: String (Required)
- **description**: String (Optional)
- **is_completed**: Boolean (Default: false)
- **user_id**: Integer (Foreign Key to User.id, Required)
- **created_at**: DateTime (Optional, Auto-generated)
- **updated_at**: DateTime (Optional, Auto-generated)

## Relationships
- A User can have many Tasks (One-to-Many)
- A Task belongs to one User (Many-to-One)

## Validation Rules
- User email must be a valid email format
- User email must be unique
- Task title must not be empty
- User password must be hashed before storage
- Task user_id must reference an existing User

## State Transitions
- User: Active/Inactive (controlled by is_active field)
- Task: Pending/Completed (controlled by is_completed field)