import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import date

from app.database import get_db
from app.models import Attendance, Employee, AttendanceStatus
from app.schemas import AttendanceCreate, AttendanceResponse, AttendanceWithEmployee

router = APIRouter(prefix="/api/attendance", tags=["attendance"])


@router.get("", response_model=List[AttendanceWithEmployee])
def get_attendance(
    employee_id: Optional[str] = Query(None),
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Attendance)

    if employee_id:
        query = query.filter(Attendance.employee_id == employee_id)
    if date_from:
        query = query.filter(Attendance.date >= date_from)
    if date_to:
        query = query.filter(Attendance.date <= date_to)

    records = query.order_by(Attendance.date.desc()).all()

    result = []
    for record in records:
        data = AttendanceWithEmployee.model_validate(record)
        data.employee_name = record.employee.full_name if record.employee else None
        result.append(data)
    return result


@router.post(
    "", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED
)
def mark_attendance(attendance: AttendanceCreate, db: Session = Depends(get_db)):
    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == attendance.employee_id)
        .first()
    )
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{attendance.employee_id}' not found",
        )

    existing = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == attendance.employee_id,
            Attendance.date == attendance.date,
        )
        .first()
    )
    if existing:
        existing.status = AttendanceStatus(attendance.status.value)
        db.commit()
        db.refresh(existing)
        return existing

    db_attendance = Attendance(
        id=str(uuid.uuid4()),
        employee_id=attendance.employee_id,
        date=attendance.date,
        status=AttendanceStatus(attendance.status.value),
    )
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance


@router.get("/summary/{employee_id}")
def get_attendance_summary(employee_id: str, db: Session = Depends(get_db)):
    employee = (
        db.query(Employee).filter(Employee.employee_id == employee_id).first()
    )
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID '{employee_id}' not found",
        )

    total_present = (
        db.query(func.count(Attendance.id))
        .filter(
            Attendance.employee_id == employee_id,
            Attendance.status == AttendanceStatus.PRESENT,
        )
        .scalar()
    )
    total_absent = (
        db.query(func.count(Attendance.id))
        .filter(
            Attendance.employee_id == employee_id,
            Attendance.status == AttendanceStatus.ABSENT,
        )
        .scalar()
    )

    return {
        "employee_id": employee_id,
        "employee_name": employee.full_name,
        "total_present": total_present,
        "total_absent": total_absent,
        "total_days": total_present + total_absent,
    }
