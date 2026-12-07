import json
from pathlib import Path

RESOURCE_FILE = Path(__file__).parent / "data" / "learning_resources.json"

def load_resources():
    return json.loads(RESOURCE_FILE.read_text(encoding="utf-8"))

def build_recommendations(gaps):
    resources = load_resources()
    ordered = sorted(gaps.items(), key=lambda item: item[1]["gap"], reverse=True)
    suggestions = []
    for skill, details in ordered:
        if details["gap"] > 0:
            suggestions.append({
                "skill": skill,
                "gap": details["gap"],
                "priority": "High" if details["gap"] >= 25 else "Medium" if details["gap"] >= 10 else "Low",
                "resources": resources.get(skill, [f"Practice {skill} fundamentals", f"Build a small {skill} project"])
            })
    return suggestions
