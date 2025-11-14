import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TaskForm from "./pages/TaskForm";
import AdminTaskForm from "./pages/AdminTaskForm";

// Protected for normal users
const Protected = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/logintest" />;
  if (user.role === "admin") return <Navigate to="/admin/dashboard" />; // admin redirect
  return children;
};

// Protected for admins only
const AdminProtected = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/logintest" />;
  if (user.role !== "admin") return <Navigate to="/dashboardtest" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/logintest" />} />
        <Route path="/logintest" element={<Login />} />
        <Route path="/registertest" element={<Register />} />

        {/* User Routes */}
        <Route path="/dashboardtest" element={<Protected><Dashboard /></Protected>} />
        <Route path="/task/new" element={<Protected><TaskForm /></Protected>} />
        <Route path="/task/:id" element={<Protected><TaskForm /></Protected>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminProtected><AdminDashboard /></AdminProtected>} />
        <Route path="/admin/task/:id" element={<AdminProtected><AdminTaskForm /></AdminProtected>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
