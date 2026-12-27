# Todo App

A full-stack todo application with a **FastAPI** backend and a **React + Vite** frontend.

- **Backend:** http://localhost:8000 (API docs at `/docs`)
- **Frontend:** http://localhost:5173

## Tech stack

| Layer | Technology |
|-------|------------|
| Backend | FastAPI (Python 3.11), SQLAlchemy 2.0, SQLite, Uvicorn |
| Frontend | React 18, Vite, Tailwind CSS, Axios, Lucide React |
| Runner | PowerShell (`start-app.ps1`) |

## Prerequisites

- **Python 3.11+** (with `pip` on PATH)
- **Node.js 18+** (with `npm` on PATH)
- **PowerShell** (for the one-command starter, Windows)

## Quick start (one command)

From the project root, run:

```powershell
.\start-app.ps1
```

This script will:

1. Create a Python virtual environment in `backend/venv` (if missing)
2. Install Python dependencies from `backend/requirements.txt`
3. Start the FastAPI backend on `http://localhost:8000`
4. Install npm dependencies in `frontend/`
5. Start the Vite dev server on `http://localhost:5173`

Press `Ctrl+C` to stop both servers.

## Manual setup

### Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --app-dir backend
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

## Project structure

```
todo-project/
├── README.md
├── .gitignore
├── start-app.ps1            # One-command starter (PowerShell)
├── backend/
│   ├── README.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── crud.py          # Database CRUD operations
│   │   └── routers/
│   │       └── todos.py     # Todo API routes (/api/todos)
│   └── venv/                # Python virtual environment (gitignored)
├── frontend/
│   ├── README.md
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       └── App.jsx
└── venv/                    # Legacy venv (gitignored)
```

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API health check |
| GET | `/health` | Health status |
| GET | `/api/todos` | List all todos |
| POST | `/api/todos` | Create a todo |
| GET | `/api/todos/{id}` | Get a todo by ID |
| PUT | `/api/todos/{id}` | Update a todo |
| DELETE | `/api/todos/{id}` | Delete a todo |

Full interactive documentation is available at `http://localhost:8000/docs` once the backend is running.

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./todos.db` | SQLAlchemy database connection string |

## License

This project is private and maintained by GC204.
