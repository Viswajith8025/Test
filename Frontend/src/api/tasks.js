import API from "./axiosInstance";

// Get all tasks for logged-in user
export const fetchTasks = async () => {
  const res = await API.get("/tasks");
  return res.data;
};

export const fetchTaskById = async (id) => {
  const res = await API.get(`/tasks/${id}`);
  return res.data;
};

export const createTask = async (task) => {
  const res = await API.post("/tasks", task);
  return res.data;
};

export const updateTask = async (id, data) => {
  const res = await API.put(`/tasks/${id}`, data);
  return res.data;
};

export const deleteTask = async (id) => {
  const res = await API.delete(`/tasks/${id}`);
  return res.data;
};
