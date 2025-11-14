import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTaskById, createTask, updateTask } from "../api/tasks";
import "./TaskForm.css";

export default function TaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "",
    dueDate: "",
    completed: false
  });

  const { data, isLoading } = useQuery({
    queryKey: ["task", id],
    queryFn: () => fetchTaskById(id),
    enabled: isEditing,
  });

  useEffect(() => {
    if (data) {
      setForm({
        title: data.title || "",
        description: data.description || "",
        priority: data.priority || "",
        dueDate: data.dueDate?.slice(0, 10) || "",
        completed: data.completed || false
      });
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const createMut = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      navigate("/dashboardtest");
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateTask(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      navigate("/dashboardtest");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.title.trim()) {
      alert("Title is required!");
      return;
    }

    if (isEditing) {
      updateMut.mutate({ id, data: form });
    } else {
      createMut.mutate(form);
    }
  };

  const handleCancel = () => {
    navigate("/dashboardtest");
  };

  const isSubmitting = createMut.isPending || updateMut.isPending;

  if (isLoading && isEditing) {
    return <div className="loading-container">Loading task...</div>;
  }

  return (
    <div className="taskform-page">
      <div className="taskform-header">
        <div className="header-content">
          <Link to="/dashboardtest" className="back-link">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="taskform-main">
        <div className="taskform-container">
          <div className="taskform-card">
            <div className="card-header">
              <div className="header-icon">
                {isEditing ? "✏️" : "➕"}
              </div>
              <div>
                <h2>{isEditing ? "Edit Task" : "Create New Task"}</h2>
                <p>{isEditing ? "Update your task details" : "Add a new task to your dashboard"}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="taskform">
              <div className="form-group">
                <label htmlFor="title">
                  Title <span className="required">*</span>
                </label>
                <div className="input-wrapper">
                  <input
                    id="title"
                    type="text"
                    name="title"
                    placeholder="Enter task title"
                    required
                    value={form.title}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter task description"
                  value={form.description}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <div className="select-wrapper">
                    <select
                      id="priority"
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    >
                      <option value="">Select priority</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="dueDate">Due Date</label>
                  <div className="input-wrapper">
                    <input
                      id="dueDate"
                      type="date"
                      name="dueDate"
                      value={form.dueDate}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="completed"
                    checked={form.completed}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                  Mark as completed
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isSubmitting || !form.title.trim()}
                >
                  {isSubmitting && <div className="spinner"></div>}
                  {isEditing ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </div>

          <div className="tips-card">
            <div className="tips-header">
              <h3>💡 Tips</h3>
            </div>
            <ul className="tips-list">
              <li>Use clear and descriptive titles</li>
              <li>Set priorities to organize your work</li>
              <li>Add due dates to stay on track</li>
              <li>Break large tasks into smaller ones</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}