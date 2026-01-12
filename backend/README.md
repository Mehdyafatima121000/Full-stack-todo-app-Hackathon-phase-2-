# Todo App Backend - Phase 2

This is the backend for the Todo App Phase 2, built with FastAPI and deployed on Vercel.

## Features

- JWT Authentication for all /tasks routes
- GET /tasks only returns tasks for the current authenticated user
- POST route links new tasks to the user_id
- CORS enabled for http://localhost:3000

## API Endpoints

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/tasks/` - Create a new task (requires authentication)
- `GET /api/tasks/` - Get all tasks for the authenticated user (requires authentication)
- `PATCH /api/tasks/{task_id}` - Update a task (requires authentication)
- `DELETE /api/tasks/{task_id}` - Delete a task (requires authentication)

## Environment Variables

- `SECRET_KEY` - Secret key for JWT tokens
- `DATABASE_URL` - Database connection string (defaults to SQLite)

## Deployment on Vercel

This project is configured for deployment on Vercel. The `vercel.json` file contains the necessary configuration.

To deploy:

1. Install the Vercel CLI: `npm i -g vercel`
2. Run `vercel` in this directory
3. Follow the prompts to complete the deployment

## Local Development

To run locally:

1. Install dependencies: `pip install -r requirements.txt`
2. Run the application: `uvicorn main:app --reload`