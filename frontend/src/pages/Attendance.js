import React, { useState, useEffect, useCallback } from "react";
import { FiPlus, FiCalendar } from "react-icons/fi";
import { getAttendance, getEmployees, markAttendance, getAttendanceSummary } from "../api";
import Modal from "../components/Modal";

function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMark, setShowMark] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [summaryData, setSummaryData] = useState(null);

  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  const [form, setForm] = useState({
    employee_id: "",
    date: new Date().toISOString().split("T")[0],
    status: "Present",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterEmployee) params.employee_id = filterEmployee;
      if (filterDateFrom) params.date_from = filterDateFrom;
      if (filterDateTo) params.date_to = filterDateTo;
      const res = await getAttendance(params);
      setRecords(res.data);
      setError("");
    } catch {
      setError("Failed to load attendance records. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [filterEmployee, filterDateFrom, filterDateTo]);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await getEmployees();
      setEmployees(res.data);
    } catch {
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    async function fetchSummary() {
      if (filterEmployee) {
        try {
          const res = await getAttendanceSummary(filterEmployee);
          setSummaryData(res.data);
        } catch {
          setSummaryData(null);
        }
      } else {
        setSummaryData(null);
      }
    }
    fetchSummary();
  }, [filterEmployee, records]);

  async function handleMark(e) {
    e.preventDefault();
    const errors = {};
    if (!form.employee_id) errors.employee_id = "Select an employee";
    if (!form.date) errors.date = "Date is required";
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      await markAttendance(form);
      setShowMark(false);
      setForm({
        employee_id: "",
        date: new Date().toISOString().split("T")[0],
        status: "Present",
      });
      setFormErrors({});
      setSuccessMsg("Attendance marked successfully");
      fetchRecords();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setFormErrors({ submit: detail || "Failed to mark attendance" });
    } finally {
      setSubmitting(false);
    }
  }

  function clearFilters() {
    setFilterEmployee("");
    setFilterDateFrom("");
    setFilterDateTo("");
  }

  const hasFilters = filterEmployee || filterDateFrom || filterDateTo;

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <button className="btn btn-primary" onClick={() => setShowMark(true)}>
          <FiPlus /> Mark Attendance
        </button>
      </div>

      {successMsg && <div className="alert success">{successMsg}</div>}
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        <div className="filters">
          <div className="form-group">
            <label>Employee</label>
            <select
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.full_name} ({emp.employee_id})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>From Date</label>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
            />
          </div>
          {hasFilters && (
            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {summaryData && (
        <div className="dashboard-cards" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-icon green" style={{ fontSize: 18, width: 40, height: 40 }}>P</div>
            <div className="stat-info">
              <h3 style={{ fontSize: 22 }}>{summaryData.total_present}</h3>
              <p>Total Present</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red" style={{ fontSize: 18, width: 40, height: 40 }}>A</div>
            <div className="stat-info">
              <h3 style={{ fontSize: 22 }}>{summaryData.total_absent}</h3>
              <p>Total Absent</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue" style={{ fontSize: 18, width: 40, height: 40 }}>#</div>
            <div className="stat-info">
              <h3 style={{ fontSize: 22 }}>{summaryData.total_days}</h3>
              <p>Total Days</p>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading attendance records...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><FiCalendar /></div>
            <h3>No attendance records found</h3>
            <p>
              {hasFilters
                ? "Try adjusting your filters"
                : "Click \"Mark Attendance\" to record attendance"}
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{record.employee_id}</td>
                    <td>{record.employee_name || "-"}</td>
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

      {showMark && (
        <Modal onClose={() => { setShowMark(false); setFormErrors({}); }}>
          <h2>Mark Attendance</h2>
          {formErrors.submit && (
            <div className="alert error">{formErrors.submit}</div>
          )}
          <form onSubmit={handleMark}>
            <div className="form-group">
              <label>Employee</label>
              <select
                className={formErrors.employee_id ? "error" : ""}
                value={form.employee_id}
                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
              >
                <option value="">Select an employee</option>
                {employees.map((emp) => (
                  <option key={emp.employee_id} value={emp.employee_id}>
                    {emp.full_name} ({emp.employee_id})
                  </option>
                ))}
              </select>
              {formErrors.employee_id && <div className="error-text">{formErrors.employee_id}</div>}
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                className={formErrors.date ? "error" : ""}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {formErrors.date && <div className="error-text">{formErrors.date}</div>}
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setShowMark(false); setFormErrors({}); }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Saving..." : "Mark Attendance"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Attendance;
