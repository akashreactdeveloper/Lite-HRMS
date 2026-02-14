from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date

from app.database import get_db
from app.models import Employee, Attendance, AttendanceStatus
from app.schemas import DashboardSummary

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardSummary)
def get_dashboard(db: Session = Depends(get_db)):
    total_employees = db.query(func.count(Employee.employee_id)).scalar()

    today = date.today()
    total_present_today = (
        db.query(func.count(Attendance.id))
        .filter(Attendance.date == today, Attendance.status == AttendanceStatus.PRESENT)
        .scalar()
    )
    total_absent_today = (
        db.query(func.count(Attendance.id))
        .filter(Attendance.date == today, Attendance.status == AttendanceStatus.ABSENT)
        .scalar()
    )

    department_count = (
        db.query(func.count(func.distinct(Employee.department))).scalar()
    )

    return DashboardSummary(
        total_employees=total_employees,
        total_present_today=total_present_today,
        total_absent_today=total_absent_today,
        department_count=department_count,
    )
