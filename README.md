# HRMS Lite

A lightweight Human Resource Management System for managing employee records and tracking daily attendance.

## Tech Stack

| Layer    | Technology       |
| -------- | ---------------- |
| Frontend | React 18         |
| Backend  | FastAPI (Python) |
| Database | PostgreSQL       |

## Features

### Core
- **Employee Management** – Add, view, and delete employee records with validation (unique ID, valid email, duplicate checking)
- **Attendance Management** – Mark daily attendance (Present/Absent), view records per employee
- **Dashboard** – Summary cards showing total employees, present/absent today, department count

### Bonus
- Filter attendance records by employee and date range
- Per-employee attendance summary (total present/absent days)
- Dashboard with real-time statistics

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models.py        # Employee & Attendance ORM models
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── routers/
│   │       ├── employees.py  # Employee CRUD endpoints
│   │       ├── attendance.py # Attendance endpoints
│   │       └── dashboard.py  # Dashboard summary endpoint
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api.js            # Axios API client
│   │   ├── App.js            # Root component with routing
│   │   ├── components/       # Reusable UI components
│   │   │   ├── Sidebar.js
│   │   │   ├── Modal.js
│   │   │   └── ConfirmDialog.js
│   │   └── pages/            # Page components
│   │       ├── Dashboard.js
│   │       ├── Employees.js
│   │       └── Attendance.js
│   └── package.json
└── README.md
```

## API Endpoints

| Method | Endpoint                          | Description                    |
| ------ | --------------------------------- | ------------------------------ |
| GET    | `/api/employees`                  | List all employees             |
| GET    | `/api/employees/:id`              | Get employee by ID             |
| POST   | `/api/employees`                  | Create a new employee          |
| DELETE | `/api/employees/:id`              | Delete an employee             |
| GET    | `/api/attendance`                 | List attendance (with filters) |
| POST   | `/api/attendance`                 | Mark/update attendance         |
| GET    | `/api/attendance/summary/:id`     | Employee attendance summary    |
| GET    | `/api/dashboard`                  | Dashboard statistics           |
| GET    | `/api/health`                     | Health check                   |

## Running Locally

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL running locally

### Backend

```bash
# Create database
psql -U <your_user> -d postgres -c "CREATE DATABASE hrms_lite;"

# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Update .env with your database URL
# DATABASE_URL=postgresql://<user>:<password>@localhost:5432/hrms_lite

# Start server
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Docs at `http://localhost:8000/docs`.

### Frontend

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm start
```

The app will open at `http://localhost:3000`.

## Assumptions & Limitations

- Single admin user, no authentication required
- Employee ID is user-defined (not auto-generated) for flexibility
- Attendance for the same employee + date combination updates the existing record instead of creating a duplicate
- Leave management, payroll, and advanced HR features are out of scope
