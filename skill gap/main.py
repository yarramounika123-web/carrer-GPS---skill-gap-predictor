from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pathlib import Path
import json
import random

from database import init_db, save_assessment, recent_assessments
from skill_gap import calculate_gaps, average_gap
from model import predict_readiness
from recommendations import build_recommendations

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "career_requirements.json"

app = FastAPI(title="Student Skill Gap Predictor")
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

def load_roles():
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))

QUESTIONS_FILE = BASE_DIR / "data" / "questions.json"

def load_questions():
    return json.loads(QUESTIONS_FILE.read_text(encoding="utf-8"))

PROJECTS_FILE = BASE_DIR / "data" / "projects.json"

def load_projects():
    return json.loads(PROJECTS_FILE.read_text(encoding="utf-8"))

def suggest_projects(gaps, limit=6):
    """Rank projects by how much of the user's skill gaps they cover."""
    ranked = []
    for p in load_projects():
        covered = [s for s in p["skills"] if gaps.get(s, {}).get("gap", 0) > 0]
        if covered:
            weight = sum(gaps[s]["gap"] for s in covered)
            ranked.append((weight, {**p, "closes": covered}))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [p for _, p in ranked[:limit]]

def grade_skill(skill_questions, answers):
    """answers = {question_id(str): chosen original option index}.
    Returns score 0-100, correct count, total, and review list of wrong answers."""
    total = sum(q.get("w", 1) for q in skill_questions)
    earned = 0
    correct = 0
    review = []
    for i, q in enumerate(skill_questions):
        chosen = answers.get(str(i))
        is_ok = isinstance(chosen, int) and not isinstance(chosen, bool) and chosen == q["answer"]
        if is_ok:
            earned += q.get("w", 1)
            correct += 1
        valid = isinstance(chosen, int) and not isinstance(chosen, bool) and 0 <= chosen < len(q["options"])
        review.append({
            "ok": is_ok,
            "q": q["q"],
            "your": q["options"][chosen] if valid else None,
            "correct": q["options"][q["answer"]],
            "explanation": q.get("exp") or "Correct answer: " + q["options"][q["answer"]]
        })
    return (round(earned / total * 100) if total else 0), correct, len(skill_questions), review

@app.on_event("startup")
def startup():
    init_db()

@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    roles = load_roles()
    return templates.TemplateResponse("index.html", {"request": request, "roles": roles})

@app.get("/api/roles")
def roles():
    return load_roles()

@app.get("/api/questions")
def questions(role: str):
    roles = load_roles()
    if role not in roles:
        return JSONResponse({"error": "Please select a valid career role."}, status_code=400)
    bank = load_questions()
    result = {}
    for skill in roles[role]:
        # Correct answers are NOT sent to the browser.
        items = []
        for qid, q in enumerate(bank.get(skill, [])):
            opts = [{"k": k, "t": t} for k, t in enumerate(q["options"])]
            random.shuffle(opts)  # options in a new order every attempt
            items.append({"qid": qid, "q": q["q"], "options": opts})
        random.shuffle(items)  # questions in a new order every attempt
        result[skill] = items
    return result

@app.get("/api/projects")
def projects():
    return load_projects()

@app.post("/api/analyze")
async def analyze(payload: dict):
    name = str(payload.get("name", "Student")).strip()[:80] or "Student"
    role = str(payload.get("role", "Python Developer"))
    roles = load_roles()
    if role not in roles:
        return JSONResponse({"error": "Please select a valid career role."}, status_code=400)
    raw_answers = payload.get("answers", {})
    bank = load_questions()
    scores = {}
    quiz = {}
    review = []
    for skill in roles[role]:
        answers = raw_answers.get(skill, {}) if isinstance(raw_answers, dict) else {}
        if not isinstance(answers, dict):
            answers = {}
        score, correct, total, wrong = grade_skill(bank.get(skill, []), answers)
        scores[skill] = score
        quiz[skill] = {"correct": correct, "total": total}
        for w in wrong:
            review.append({"skill": skill, **w})
    gaps = calculate_gaps(scores, roles[role])
    readiness = predict_readiness(scores)
    recommendations = build_recommendations(gaps)
    assessment_id = save_assessment(name, role, json.dumps(scores), json.dumps(gaps), readiness)
    return {
        "id": assessment_id,
        "name": name,
        "role": role,
        "gaps": gaps,
        "readiness": readiness,
        "average_gap": average_gap(gaps),
        "recommendations": recommendations,
        "matched": sum(1 for item in gaps.values() if item["gap"] == 0),
        "total": len(gaps),
        "quiz": quiz,
        "review": review,
        "projects": suggest_projects(gaps)
    }

@app.get("/api/history")
def history():
    rows = recent_assessments(20)
    result = []
    for row in rows:
        result.append({
            "id": row["id"], "name": row["student_name"],
            "role": row["career_role"], "readiness": row["readiness"],
            "created_at": row["created_at"]
        })
    return {"items": result}
