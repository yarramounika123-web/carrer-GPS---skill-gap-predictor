def calculate_gaps(student_scores, required_scores):
    """Return only positive gaps; a zero means the target is met."""
    result = {}
    for skill, required in required_scores.items():
        current = int(student_scores.get(skill, 0))
        result[skill] = {
            "current": current,
            "required": int(required),
            "gap": max(0, int(required) - current)
        }
    return result

def average_gap(gaps):
    if not gaps:
        return 0
    return round(sum(item["gap"] for item in gaps.values()) / len(gaps), 1)
