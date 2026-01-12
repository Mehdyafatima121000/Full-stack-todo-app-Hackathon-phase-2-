// Example of how frontend API calls should be updated to use relative paths
// Instead of calling 'http://localhost:8000/api/tasks/', use '/api/tasks/'

const API_BASE_URL = '/api'; // Relative path that will work with Vercel rewrites

// Example API calls that should be updated in your frontend
export const api = {
  // Authentication
  register: (userData) => fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  }),
  
  login: (credentials) => fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      username: credentials.email,
      password: credentials.password,
    }),
  }),

  // Tasks
  getTasks: (token) => fetch(`${API_BASE_URL}/tasks/`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),
  
  createTask: (taskData, token) => fetch(`${API_BASE_URL}/tasks/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(taskData),
  }),
  
  updateTask: (taskId, taskData, token) => fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(taskData),
  }),
  
  deleteTask: (taskId, token) => fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }),
};