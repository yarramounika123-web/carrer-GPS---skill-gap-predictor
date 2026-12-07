import numpy as np
from sklearn.ensemble import RandomForestClassifier

# Synthetic demonstration data. Categories are generated from transparent
# score bands; this is a prototype exercise, not validated career prediction.
def train_readiness_model():
    rng = np.random.default_rng(42)
    X = rng.integers(0, 101, size=(600, 5))
    averages = X.mean(axis=1)
    y = np.where(averages >= 70, "Role-aligned",
        np.where(averages >= 45, "Developing", "Needs improvement"))
    model = RandomForestClassifier(n_estimators=120, random_state=42)
    model.fit(X, y)
    return model

MODEL = train_readiness_model()

def predict_readiness(skill_scores):
    feature_names = ["Python", "SQL", "DSA", "Statistics", "Problem Solving"]
    values = [int(skill_scores.get(name, 0)) for name in feature_names]
    return str(MODEL.predict([values])[0])
