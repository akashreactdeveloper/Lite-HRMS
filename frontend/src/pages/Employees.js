import React, { useState, useEffect, useCallback } from "react";
import { FiPlus, FiTrash2, FiUsers } from "react-icons/fi";
import { getEmployees, createEmployee, deleteEmployee } from "../api";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";

const INITIAL_FORM = { employee_id: "", full_name: "", email: "", department: "" };

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getEmployees();
      setEmployees(res.data);
      setError("");
    } catch {
      setError("Failed to load employees. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  function validateForm() {
    const errors = {};
    if (!form.employee_id.trim()) errors.employee_id = "Employee ID is required";
    if (!form.full_name.trim()) errors.full_name = "Full name is required";
    if (!form.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Invalid email format";
    }
    if (!form.department.trim()) errors.department = "Department is required";
    return errors;
  }

  async function handleAdd(e) {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      await createEmployee(form);
      setShowAdd(false);
      setForm(INITIAL_FORM);
      setFormErrors({});
      setSuccessMsg("Employee added successfully");
      fetchEmployees();
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail) {
        setFormErrors({ submit: detail });
      } else {
        setFormErrors({ submit: "Failed to add employee" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteEmployee(deleteTarget.employee_id);
      setDeleteTarget(null);
      setSuccessMsg("Employee deleted successfully");
      fetchEmployees();
    } catch {
      setError("Failed to delete employee");
      setDeleteTarget(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Employees</h1>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <FiPlus /> Add Employee
        </button>
      </div>

      {successMsg && <div className="alert success">{successMsg}</div>}
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading employees...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><FiUsers /></div>
            <h3>No employees found</h3>
            <p>Click "Add Employee" to create your first employee record</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.employee_id}>
                    <td>{emp.employee_id}</td>
                    <td>{emp.full_name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => setDeleteTarget(emp)}
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <Modal onClose={() => { setShowAdd(false); setFormErrors({}); }}>
          <h2>Add New Employee</h2>
          {formErrors.submit && (
            <div className="alert error">{formErrors.submit}</div>
          )}
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="text"
                className={formErrors.employee_id ? "error" : ""}
                value={form.employee_id}
                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                placeholder="e.g., EMP001"
              />
              {formErrors.employee_id && <div className="error-text">{formErrors.employee_id}</div>}
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className={formErrors.full_name ? "error" : ""}
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="e.g., John Doe"
              />
              {formErrors.full_name && <div className="error-text">{formErrors.full_name}</div>}
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className={formErrors.email ? "error" : ""}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="e.g., john@company.com"
              />
              {formErrors.email && <div className="error-text">{formErrors.email}</div>}
            </div>
            <div className="form-group">
              <label>Department</label>
              <input
                type="text"
                className={formErrors.department ? "error" : ""}
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g., Engineering"
              />
              {formErrors.department && <div className="error-text">{formErrors.department}</div>}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setShowAdd(false); setFormErrors({}); }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Adding..." : "Add Employee"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Employee"
          message={`Are you sure you want to delete ${deleteTarget.full_name}?`}
          subtitle="This will also remove all their attendance records. This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

export default Employees;
