import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export const getEmployees = () => api.get("/employees");
export const getEmployee = (id) => api.get(`/employees/${id}`);
export const createEmployee = (data) => api.post("/employees", data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);

export const getAttendance = (params) => api.get("/attendance", { params });
export const markAttendance = (data) => api.post("/attendance", data);
export const getAttendanceSummary = (id) => api.get(`/attendance/summary/${id}`);

export const getDashboard = () => api.get("/dashboard");

export default api;
