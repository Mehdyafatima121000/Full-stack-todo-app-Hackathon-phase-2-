import { useState, useEffect } from 'react';
import axios from 'axios';
import Auth from '../components/Auth';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

// Base URL for API
const API_BASE = "http://127.0.0.1:8000";

export default function Home() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user from localStorage on initial render
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        fetchTasks();
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Fetch tasks for the authenticated user
  const fetchTasks = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/tasks/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle login
  const handleLogin = async (email, password) => {
    try {
      // Use URLSearchParams for login request to match FastAPI OAuth2 expectation
      const params = new URLSearchParams();
      params.append('username', email);
      params.append('password', password);

      const response = await axios.post(`${API_BASE}/token`, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      });

      const { access_token } = response.data;

      // Get user info after login
      localStorage.setItem('token', access_token);

      // For now, we'll just store the email as user data
      // In a real app, you might want to fetch user details
      const userData = { email };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));

      fetchTasks();
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed: ' + (error.response?.data?.detail || error.message));
    }
  };

  // Handle registration
  const handleRegister = async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, {
        email,
        password
      });

      const { access_token } = response.data;

      // Set up authorization
      localStorage.setItem('token', access_token);

      // Store user info
      const userData = { email };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));

      fetchTasks();
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed: ' + (error.response?.data?.detail || error.message));
    }
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setTasks([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Add a new task
  const handleAddTask = async (taskData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE}/tasks/`, taskData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTasks([...tasks, response.data]);
    } catch (error) {
      console.error('Error adding task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  // Update an existing task
  const handleUpdateTask = async (taskId, updatedData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(`${API_BASE}/tasks/${taskId}`, updatedData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTasks(tasks.map(task =>
        task.id === taskId ? response.data : task
      ));
    } catch (error) {
      console.error('Error updating task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  // Delete a task
  const handleDeleteTask = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/tasks/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Todo App</h1>
        {user && (
          <div className="user-info">
            <span>Welcome, {user.email}!</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </header>

      <main>
        {!user ? (
          <Auth onLogin={handleLogin} onRegister={handleRegister} />
        ) : (
          <>
            <TaskForm onAddTask={handleAddTask} />
            {loading ? (
              <p>Loading tasks...</p>
            ) : (
              <TaskList
                tasks={tasks}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            )}
          </>
        )}
      </main>

      <style jsx global>{`
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
          background-color: #f5f5f5;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 10px;
          border-bottom: 1px solid #eee;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .auth-container {
          max-width: 400px;
          margin: 0 auto;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }

        .auth-container h2 {
          text-align: center;
          margin-bottom: 20px;
        }

        .auth-container input {
          width: 100%;
          padding: 10px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
          border-radius: 4px;
          box-sizing: border-box;
        }

        .auth-container button {
          width: 100%;
          padding: 10px;
          background-color: #0070f3;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .auth-container button:hover {
          background-color: #0051cc;
        }

        .auth-container p {
          text-align: center;
          margin-top: 15px;
        }

        .auth-container p button {
          background: none;
          color: #0070f3;
          text-decoration: underline;
          cursor: pointer;
        }

        .task-form {
          margin-bottom: 30px;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }

        .task-form h2 {
          margin-top: 0;
        }

        .task-form input, .task-form textarea {
          width: 100%;
          padding: 10px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
          border-radius: 4px;
          box-sizing: border-box;
        }

        .task-form button {
          padding: 10px 20px;
          background-color: #28a745;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .task-form button:hover {
          background-color: #218838;
        }

        .task-list h2 {
          margin-top: 0;
        }

        .task-item {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          margin-bottom: 10px;
        }

        .task-item.completed {
          background-color: #f8f9fa;
        }

        .task-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .task-content span {
          flex-grow: 1;
          margin: 0 10px;
        }

        .task-actions {
          display: flex;
          gap: 5px;
        }

        .task-actions button {
          padding: 5px 10px;
          background-color: #6c757d;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9em;
        }

        .task-actions button:hover {
          background-color: #5a6268;
        }

        .edit-form {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .edit-form input {
          flex-grow: 1;
          padding: 5px;
        }

        .edit-form button {
          padding: 5px 10px;
          font-size: 0.9em;
        }
      `}</style>
    </div>
  );
}