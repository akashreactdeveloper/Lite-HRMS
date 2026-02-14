from pydantic import BaseModel, EmailStr, field_validator
from datetime import date
from typing import Optional
from enum import Enum


class AttendanceStatusEnum(str, Enum):
    PRESENT = "Present"
    ABSENT = "Absent"


class EmployeeCreate(BaseModel):
    employee_id: str
    full_name: str
    email: EmailStr
    department: str

    @field_validator("employee_id")
    @classmethod
    def employee_id_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Employee ID cannot be empty")
        return v.strip()

    @field_validator("full_name")
    @classmethod
    def full_name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Full name cannot be empty")
        return v.strip()

    @field_validator("department")
    @classmethod
    def department_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Department cannot be empty")
        return v.strip()


class EmployeeResponse(BaseModel):
    employee_id: str
    full_name: str
    email: str
    department: str

    model_config = {"from_attributes": True}


class AttendanceCreate(BaseModel):
    employee_id: str
    date: date
    status: AttendanceStatusEnum


class AttendanceResponse(BaseModel):
    id: str
    employee_id: str
    date: date
    status: AttendanceStatusEnum

    model_config = {"from_attributes": True}


class AttendanceWithEmployee(AttendanceResponse):
    employee_name: Optional[str] = None


class DashboardSummary(BaseModel):
    total_employees: int
    total_present_today: int
    total_absent_today: int
    department_count: int
