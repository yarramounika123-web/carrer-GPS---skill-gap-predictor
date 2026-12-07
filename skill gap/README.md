# Student Skill Gap Predictor — Career GPS Dashboard

A working FastAPI web application with a dashboard inspired by the screenshot you shared.

## Features
- Clean Career GPS dashboard with responsive sidebar navigation
- Select a target role: Python Developer, Web Developer, Data Analyst, or Machine Learning Engineer
- Rate your current skill levels from 0 to 100
- Compare your scores with configurable role requirements
- Calculate transparent skill gaps and readiness profile
- Prioritized learning recommendations
- Save assessments to a local SQLite database and view recent history
- Projects page and light/dark theme toggle

## Requirements
- Python 3.10 or newer (Python 3.12 is suitable)

## Run on Windows (VS Code)
1. Extract the ZIP file.
2. Open the extracted `SKILL_GAP_AI_Dashboard` folder in VS Code.
3. Open Terminal → New Terminal.
4. Create a virtual environment (recommended):
   `py -3.12 -m venv .venv`
5. Activate it:
   PowerShell: `.venv\\Scripts\\Activate.ps1`
   If PowerShell blocks activation, run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` and activate again.
6. Install packages:
   `python -m pip install -r requirements.txt`
7. Start the app:
   `python -m uvicorn main:app --reload`
8. Open this address in Chrome:
   `http://127.0.0.1:8000`

## Run on macOS / Linux
`python3 -m venv .venv`
`source .venv/bin/activate`
`python -m pip install -r requirements.txt`
`python -m uvicorn main:app --reload`

## Project structure
- `main.py` — FastAPI routes and API
- `database.py` — SQLite persistence
- `skill_gap.py` — transparent skill-gap calculation
- `model.py` — demonstration readiness classifier
- `recommendations.py` — learning recommendations
- `templates/index.html` — dashboard interface
- `static/style.css` — responsive dashboard design
- `static/app.js` — interactive controls and API integration
- `data/` — career requirements and learning suggestions

## Important note
The included classifier uses synthetic demonstration data and score bands. It is a prototype learning aid, not a validated prediction of hiring or job success. Role requirements are editable in `data/career_requirements.json`. The database file is created automatically on first run.

## Troubleshooting
- If `uvicorn` is not recognized, use `python -m uvicorn main:app --reload`.
- If port 8000 is busy, run `python -m uvicorn main:app --reload --port 8001` and open `http://127.0.0.1:8001`.
- Keep the terminal open while using the app.
