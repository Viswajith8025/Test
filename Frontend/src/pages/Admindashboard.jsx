import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdminTasks, deleteAdminTask } from "../api/admintasks";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  const { data, isLoading, isError } = useQuery(
    ["adminTasks", page, debouncedSearch],
    () => fetchAdminTasks(page, 10, debouncedSearch),
    { keepPreviousData: true }
  );

  const del = useMutation({
    mutationFn: (id) => deleteAdminTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["adminTasks"] }),
  });

  if (isLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div style={styles.loadingContainer}>
        <p>Error fetching tasks.</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.headerTitle}>Admin Dashboard</h1>
          <p style={styles.headerSubtitle}>Manage all tasks across the system</p>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        <div style={styles.container}>
          {/* Search Bar */}
          <div style={styles.searchSection}>
            <input
              type="text"
              placeholder="Search tasks by title, description, or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          {/* Stats Cards */}
          <div style={styles.statsGrid}>
            <div style={{...styles.statCard, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
              <h3 style={styles.statValue}>{data.pagination?.total || 0}</h3>
              <p style={styles.statLabel}>Total Tasks</p>
            </div>
            <div style={{...styles.statCard, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
              <h3 style={styles.statValue}>{page}</h3>
              <p style={styles.statLabel}>Current Page</p>
            </div>
            <div style={{...styles.statCard, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
              <h3 style={styles.statValue}>{data.pagination?.pages || 0}</h3>
              <p style={styles.statLabel}>Total Pages</p>
            </div>
          </div>

          {/* Tasks List */}
          {data.tasks.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyText}>No tasks found</p>
            </div>
          ) : (
            <div style={styles.tasksList}>
              {data.tasks.map((task) => (
                <div key={task._id} style={styles.taskCard}>
                  <div style={styles.taskHeader}>
                    <h3 style={styles.taskTitle}>{task.title}</h3>
                    {task.priority && (
                      <span style={{
                        ...styles.badge,
                        background: task.priority === 'high' ? '#fee2e2' : 
                                   task.priority === 'medium' ? '#fef3c7' : '#dbeafe',
                        color: task.priority === 'high' ? '#991b1b' : 
                               task.priority === 'medium' ? '#92400e' : '#1e40af'
                      }}>
                        {task.priority}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p style={styles.taskDescription}>{task.description}</p>
                  )}

                  <div style={styles.taskMeta}>
                    <span style={styles.metaItem}>
                      <strong>Owner:</strong> {task.owner?.name || "Unknown"}
                    </span>
                    {task.dueDate && (
                      <span style={styles.metaItem}>
                        <strong>Due:</strong> {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div style={styles.taskActions}>
                    <Link to={`/admin/task/${task._id}`} style={styles.editBtn}>
                      Edit
                    </Link>
                    <button
                      onClick={() => {
                        if (window.confirm("Are you sure you want to delete this task?")) {
                          del.mutate(task._id);
                        }
                      }}
                      disabled={del.isPending}
                      style={{
                        ...styles.deleteBtn,
                        opacity: del.isPending ? 0.6 : 1,
                        cursor: del.isPending ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {del.isPending ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.pagination && data.pagination.pages > 1 && (
            <div style={styles.pagination}>
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                style={{
                  ...styles.paginationBtn,
                  opacity: page <= 1 ? 0.5 : 1,
                  cursor: page <= 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Previous
              </button>
              <span style={styles.paginationText}>
                Page {page} of {data.pagination.pages}
              </span>
              <button
                disabled={page >= data.pagination.pages}
                onClick={() => setPage(page + 1)}
                style={{
                  ...styles.paginationBtn,
                  opacity: page >= data.pagination.pages ? 0.5 : 1,
                  cursor: page >= data.pagination.pages ? 'not-allowed' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          )}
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
    maxWidth: '1200px',
    margin: '0 auto'
  },
  headerTitle: {
    margin: '0 0 8px 0',
    fontSize: '28px',
    color: '#1a1a1a',
    fontWeight: '700'
  },
  headerSubtitle: {
    margin: 0,
    color: '#666',
    fontSize: '15px'
  },
  main: {
    padding: '30px 20px'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto'
  },
  searchSection: {
    marginBottom: '30px'
  },
  searchInput: {
    width: '100%',
    maxWidth: '500px',
    padding: '12px 16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '15px',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    padding: '24px',
    borderRadius: '12px',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  },
  statValue: {
    margin: '0 0 8px 0',
    fontSize: '36px',
    fontWeight: '700'
  },
  statLabel: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.9
  },
  tasksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  taskCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    border: '1px solid #e5e7eb'
  },
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: '12px',
    gap: '12px',
    flexWrap: 'wrap'
  },
  taskTitle: {
    margin: 0,
    fontSize: '20px',
    color: '#1a1a1a',
    fontWeight: '600',
    flex: 1
  },
  badge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  taskDescription: {
    margin: '0 0 16px 0',
    color: '#666',
    fontSize: '15px',
    lineHeight: '1.6'
  },
  taskMeta: {
    display: 'flex',
    gap: '20px',
    marginBottom: '16px',
    flexWrap: 'wrap',
    fontSize: '14px',
    color: '#666'
  },
  metaItem: {
    display: 'flex',
    gap: '6px'
  },
  taskActions: {
    display: 'flex',
    gap: '10px',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb'
  },
  editBtn: {
    flex: 1,
    padding: '10px',
    background: '#667eea',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px',
    textAlign: 'center',
    display: 'block'
  },
  deleteBtn: {
    flex: 1,
    padding: '10px',
    background: 'white',
    color: '#ef4444',
    border: '2px solid #ef4444',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  emptyText: {
    margin: 0,
    color: '#666',
    fontSize: '16px'
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px',
    marginTop: '40px'
  },
  paginationBtn: {
    padding: '10px 24px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px'
  },
  paginationText: {
    color: '#666',
    fontWeight: '500',
    fontSize: '15px'
  }
};

// Add keyframes animation for spinner
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);