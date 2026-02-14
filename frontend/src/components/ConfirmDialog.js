import React from "react";
import Modal from "./Modal";

function ConfirmDialog({ title, message, subtitle, onConfirm, onCancel, confirmLabel = "Delete", danger = true }) {
  return (
    <Modal onClose={onCancel}>
      <h2>{title}</h2>
      <div className="confirm-dialog">
        <p>{message}</p>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      <div className="modal-actions">
        <button className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
