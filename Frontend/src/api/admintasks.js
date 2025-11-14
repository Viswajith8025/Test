// src/api/admintasks.js
import API from "./axiosInstance";

// Fetch all admin tasks (with pagination and search)
export const fetchAdminTasks = async (page = 1, limit = 10, search = "") => {
  const res = await API.get(`/admin/tasks?page=${page}&limit=${limit}&search=${search}`);
  return res.data;
};

// Fetch single task by ID (admin)
export const fetchAdminTaskById = async (id) => {
  const res = await API.get(`/admin/tasks/${id}`);
  return res.data;
};

// Update a task (admin)
export const updateAdminTask = async (id, data) => {
  const res = await API.put(`/admin/tasks/${id}`, data);
  return res.data;
};

// Delete a task (admin)
export const deleteAdminTask = async (id) => {
  const res = await API.delete(`/admin/tasks/${id}`);
  return res.data;
};
