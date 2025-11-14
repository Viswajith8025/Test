import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTasks, deleteTask } from "../api/tasks";
import "./Dashboard.css";

export default function Dashboard() {
  const qc = useQueryClient();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => fetchTasks(),
  });

  const del = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/logintest";
  };

  // Calculate stats
  const stats = {
    total: tasks.length,
    completed: tasks.filter(task => task.completed).length,
    pending: tasks.filter(task => !task.completed).length,
    highPriority: tasks.filter(task => task.priority === 'high').length,
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">
              <span>✅</span>
              Task Manager
            </div>
          </div>
          <div className="header-right">
            <div className="user-info">
              <div className="user-avatar">
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="user-name">{user.name || 'User'}</span>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          <div className="page-header">
            <div>
              <h1>Task Dashboard</h1>
              <p className="page-subtitle">
                Manage your tasks efficiently
              </p>
            </div>
            <Link to="/task/new" className="btn-primary">
              ➕ New Task
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-icon-total">
                📋
              </div>
              <div className="stat-content">
                <p className="stat-label">Total Tasks</p>
                <p className="stat-value">{stats.total}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon-completed">
                ✅
              </div>
              <div className="stat-content">
                <p className="stat-label">Completed</p>
                <p className="stat-value">{stats.completed}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon-pending">
                ⏳
              </div>
              <div className="stat-content">
                <p className="stat-label">Pending</p>
                <p className="stat-value">{stats.pending}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon-high">
                🔴
              </div>
              <div className="stat-content">
                <p className="stat-label">High Priority</p>
                <p className="stat-value">{stats.highPriority}</p>
              </div>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                📝
              </div>
              <h3>No tasks yet</h3>
              <p>Get started by creating your first task</p>
              <Link to="/task/new" className="btn-empty-state">
                Create Your First Task
              </Link>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <div key={task._id} className="task-card">
                  <div className="task-card-header">
                    <h3 className="task-title">{task.title}</h3>
                    {task.completed && (
                      <span className="badge badge-completed">
                        ✅ Completed
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}

                  <div className="task-meta">
                    {task.priority && (
                      <span className={`badge badge-priority badge-priority-${task.priority}`}>
                        {task.priority}
                      </span>
                    )}
                    {task.dueDate && (
                      <span className="task-due-date">
                        📅 {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="task-actions">
                    <Link to={`/task/${task._id}`} className="btn-edit">
                      ✏️ Edit
                    </Link>
                    <button
                      onClick={() => {
                        if (window.confirm("Are you sure you want to delete this task?")) {
                          del.mutate(task._id);
                        }
                      }}
                      className="btn-delete"
                      disabled={del.isPending}
                    >
                      🗑️ {del.isPending ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}