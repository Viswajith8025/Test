
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdminTaskById, updateAdminTask } from "../api/admintasks";

export default function AdminTaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "",
    dueDate: "",
    completed: false
  });

  const { data, isLoading } = useQuery({
    queryKey: ["adminTask", id],
    queryFn: () => fetchAdminTaskById(id),
    enabled: !!id,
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

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateAdminTask(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminTasks"] });
      navigate("/admin/dashboard");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.title.trim()) {
      alert("Title is required!");
      return;
    }

    updateMut.mutate({ id, data: form });
  };

  const handleCancel = () => {
    navigate("/admin/dashboard");
  };

  const isSubmitting = updateMut.isPending;

  if (isLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading task...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <Link to="/admin/dashboard" style={styles.backLink}>
            ← Back to Admin Dashboard
          </Link>
          <h1 style={styles.headerTitle}>Edit Task (Admin)</h1>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.card}>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  required
                  value={form.title}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  name="description"
                  placeholder="Enter task description"
                  value={form.description}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  style={{...styles.input, ...styles.textarea}}
                  rows="4"
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Priority</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    style={styles.input}
                  >
                    <option value="">Select priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    name="completed"
                    checked={form.completed}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    style={styles.checkbox}
                  />
                  Mark as completed
                </label>
              </div>

              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !form.title.trim()}
                  style={{
                    ...styles.submitBtn,
                    opacity: (isSubmitting || !form.title.trim()) ? 0.6 : 1
                  }}
                >
                  {isSubmitting ? "Updating..." : "Update Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f5f7fa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    gap: '20px',
    color: '#666'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e0e0e0',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  },
  header: {
    background: 'white',
    borderBottom: '1px solid #e5e7eb',
    padding: '24px 20px'
  },
  headerContent: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  backLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '8px',
    display: 'inline-block'
  },
  headerTitle: {
    margin: 0,
    fontSize: '28px',
    color: '#1a1a1a',
    fontWeight: '700'
  },
  main: {
    padding: '30px 20px'
  },
  container: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  card: {
    background: 'white',
    padding: '32px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    border: '1px solid #e5e7eb'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
  },
  label: {
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '15px',
    transition: 'border-color 0.3s',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
  },
  textarea: {
    resize: 'vertical',
    minHeight: '100px'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    color: '#333'
  },
  checkbox: {
    width: '16px',
    height: '16px'
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb'
  },
  cancelBtn: {
    padding: '12px 24px',
    background: 'white',
    color: '#666',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer'
  },
  submitBtn: {
    padding: '12px 24px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer'
  }
};
