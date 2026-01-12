// components/TaskList.js
import { useState } from 'react';

export default function TaskList({ tasks, onUpdateTask, onDeleteTask }) {
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editText, setEditText] = useState('');

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditText(task.title);
  };

  const saveEdit = (taskId) => {
    const updatedTask = tasks.find(task => task.id === taskId);
    if (updatedTask) {
      onUpdateTask(taskId, { ...updatedTask, title: editText });
      setEditingTaskId(null);
      setEditText('');
    }
  };

  const toggleComplete = (task) => {
    onUpdateTask(task.id, { ...task, is_completed: !task.is_completed });
  };

  return (
    <div className="task-list">
      <h2>Your Tasks</h2>
      {tasks.length === 0 ? (
        <p>No tasks yet. Add a new task to get started!</p>
      ) : (
        <ul>
          {tasks.map(task => (
            <li key={task.id} className={`task-item ${task.is_completed ? 'completed' : ''}`}>
              {editingTaskId === task.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <button onClick={() => saveEdit(task.id)}>Save</button>
                  <button onClick={() => setEditingTaskId(null)}>Cancel</button>
                </div>
              ) : (
                <div className="task-content">
                  <input
                    type="checkbox"
                    checked={task.is_completed}
                    onChange={() => toggleComplete(task)}
                  />
                  <span 
                    onClick={() => startEditing(task)}
                    style={{ textDecoration: task.is_completed ? 'line-through' : 'none' }}
                  >
                    {task.title}
                  </span>
                  <div className="task-actions">
                    <button onClick={() => startEditing(task)}>Edit</button>
                    <button onClick={() => onDeleteTask(task.id)}>Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}