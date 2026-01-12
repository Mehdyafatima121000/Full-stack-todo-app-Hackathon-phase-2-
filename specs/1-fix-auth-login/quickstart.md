# Quickstart Guide: Todo App with Authentication

## Prerequisites
- Python 3.11+
- Node.js 18+
- npm/yarn/bun

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
# Create a .env file with the following content:
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./todo_app.db
```

4. Run the backend server:
```bash
python main.py
```

The backend will be available at http://127.0.0.1:8000

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install JavaScript dependencies:
```bash
npm install
```

3. Run the frontend development server:
```bash
npm run dev
```

The frontend will be available at http://localhost:3000

## API Endpoints

- Authentication: http://127.0.0.1:8000/auth/
- Tasks: http://127.0.0.1:8000/tasks/

## Usage

1. Register a new account via the frontend
2. Log in with your credentials
3. Create and manage your personal tasks
4. Only your tasks will be visible to you