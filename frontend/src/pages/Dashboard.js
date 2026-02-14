import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiCheckCircle, FiXCircle, FiLayers } from "react-icons/fi";
import { getDashboard, getEmployees, getAttendance } from "../api";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        const today = new Date().toISOString().split("T")[0];
        const [dashRes, empRes, attRes] = await Promise.all([
          getDashboard(),
          getEmployees(),
          getAttendance({ date_from: today, date_to: today }),
        ]);
        setSummary(dashRes.data);
        setRecentEmployees(empRes.data.slice(0, 5));
        setTodayAttendance(attRes.data);
      } catch (err) {
        setError("Failed to load dashboard data. Is the backend running?");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert error">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="dashboard-cards">
        <div className="stat-card">
          <div className="stat-icon blue"><FiUsers /></div>
          <div className="stat-info">
            <h3>{summary.total_employees}</h3>
            <p>Total Employees</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><FiCheckCircle /></div>
          <div className="stat-info">
            <h3>{summary.total_present_today}</h3>
            <p>Present Today</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><FiXCircle /></div>
          <div className="stat-info">
            <h3>{summary.total_absent_today}</h3>
            <p>Absent Today</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><FiLayers /></div>
          <div className="stat-info">
            <h3>{summary.department_count}</h3>
            <p>Departments</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Recent Employees</h2>
          <button className="btn btn-secondary" onClick={() => navigate("/employees")}>View All</button>
        </div>
        {recentEmployees.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><FiUsers /></div>
            <h3>No employees yet</h3>
            <p>Add your first employee to get started</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {recentEmployees.map((emp) => (
                  <tr key={emp.employee_id}>
                    <td>{emp.employee_id}</td>
                    <td>{emp.full_name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Today's Attendance</h2>
          <button className="btn btn-secondary" onClick={() => navigate("/attendance")}>View All</button>
        </div>
        {todayAttendance.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><FiCalendar /></div>
            <h3>No attendance records today</h3>
            <p>Mark attendance from the Attendance page</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todayAttendance.map((record) => (
                  <tr key={record.id}>
                    <td>{record.employee_name || record.employee_id}</td>
                    <td>
                      <span className={`badge ${record.status.toLowerCase()}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FiCalendar() {
  return <span>&#128197;</span>;
}

export default Dashboard;
