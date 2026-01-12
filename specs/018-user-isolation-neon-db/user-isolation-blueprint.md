# Technical Blueprint: User Isolation

## Overview
This document outlines the technical implementation of user isolation in the Todo application. The goal is to ensure that User A cannot see User B's data under any circumstances.

## Architecture

### Backend Implementation
- All API endpoints that return user data must filter by the authenticated user's ID
- JWT tokens contain the user ID which is used to verify ownership of data
- Database queries must include a WHERE clause filtering by user_id

### Frontend Implementation
- The frontend should only display data returned by the authenticated user's API calls
- No direct access to other users' data should be possible through the UI

## Implementation Details

### API Endpoint Modifications
All existing endpoints need to be updated to enforce user isolation:

1. **GET /tasks/**
   - Add WHERE clause: `WHERE user_id = current_user.id`
   - Only returns tasks belonging to the authenticated user

2. **POST /tasks/**
   - Automatically assigns `current_user.id` to the task's `user_id` field
   - Ensures the task is owned by the creating user

3. **GET /tasks/{task_id}**
   - Verify the task belongs to the current user before returning
   - Query: `SELECT * FROM tasks WHERE id = task_id AND user_id = current_user.id`

4. **PUT /tasks/{task_id}**
   - Verify the task belongs to the current user before updating
   - Query: `UPDATE tasks SET ... WHERE id = task_id AND user_id = current_user.id`

5. **DELETE /tasks/{task_id}**
   - Verify the task belongs to the current user before deleting
   - Query: `DELETE FROM tasks WHERE id = task_id AND user_id = current_user.id`

### Database Schema
- The Task model must include a `user_id` field that references the User model
- Foreign key constraints should be in place to maintain referential integrity

### Authentication Flow
1. User logs in and receives a JWT token
2. Token contains the user's ID in the payload
3. Each API request includes the JWT token in the Authorization header
4. Backend verifies the token and extracts the user ID
5. All data operations are filtered by the user ID

## Security Considerations
- Never expose user IDs in URLs or client-side code in a way that allows enumeration
- Always validate that requested resources belong to the authenticated user
- Implement proper error responses that don't leak information about resource existence
- Use parameterized queries to prevent SQL injection attacks

## Testing Strategy
- Create tests with multiple users to verify data isolation
- Attempt to access other users' data through direct API calls
- Verify that users can only modify their own data