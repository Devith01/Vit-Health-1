import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)


# ============================================================
# 1. LOAD DATA
# ============================================================

df = pd.read_csv("data/merged_train.csv")


# ============================================================
# 2. APPLY SAME FILTERS AS TRAINING
# ============================================================

MAIN_COMPLAINT_ENCODED = {
    "infectious": 0,
    "respiratory": 1,
    "cardiovascular": 2,
    "gastrointestinal": 3,
    "neurological": 4,
    "musculoskeletal": 5,
    "ophthalmic": 6,
    "ENT": 7,
    "genitourinary": 8,
    "trauma": 9,
    "dermatological": 10,
    "psychiatric": 11,
    "endocrine": 12
}

df = df[
    df["chief_complaint_system"].isin(
        MAIN_COMPLAINT_ENCODED.keys()
    )
].copy()

df = df[df["pain_score"] >= 0].copy()


# ============================================================
# 3. SYMPTOM EXTRACTION
# ============================================================

df["complaint_text"] = (
    df["chief_complaint_raw"]
    .fillna("")
    .astype(str)
    .str.lower()
)


def contains_any(text, keywords):
    return int(any(k in text for k in keywords))


keywords = {

    "fever": [
        "fever", "febrile", "high temperature"
    ],

    "headache": [
        "headache", "head pain", "migraine",
        "thunderclap headache"
    ],

    "body_muscle_pain": [
        "muscle pain", "muscle ache",
        "muscle soreness", "muscle strain",
        "muscular pain", "myalgia",
        "body ache", "bodyache",
        "generalised muscle soreness",
        "generalized muscle soreness",
        "musculoskeletal",
        "back pain", "low back pain",
        "shoulder pain", "limb pain",
        "extremity pain", "joint pain"
    ],

    "breathing_difficulty": [
        "difficulty breathing",
        "breathing difficulty",
        "shortness of breath",
        "short of breath",
        "breathlessness",
        "dyspnea", "dyspnoea",
        "respiratory distress",
        "trouble breathing",
        "unable to breathe"
    ],

    "vomiting": [
        "vomiting", "vomit", "emesis"
    ],

    "diarrhea": [
        "diarrhea", "diarrhoea",
        "loose stool", "loose stools",
        "watery stool"
    ],

    "fatigue": [
        "fatigue", "fatigued", "weakness",
        "weak", "tired", "tiredness",
        "exhaustion", "exhausted",
        "malaise"
    ],

    "chest_pain": [
        "chest pain",
        "chest discomfort",
        "chest pressure",
        "chest tightness",
        "pleuritic chest pain",
        "exertional chest pain",
        "chest wall pain"
    ],

    "dizziness": [
        "dizziness", "dizzy",
        "lightheaded", "light-headed",
        "vertigo", "near-syncope",
        "near syncope", "fainting",
        "fainted", "syncope"
    ],

    "abdominal_pain": [
        "abdominal pain",
        "abdomen pain",
        "stomach pain",
        "belly pain",
        "abdominal cramping",
        "abdominal cramps",
        "stomach ache",
        "stomachache",
        "epigastric pain"
    ]
}


for feature, words in keywords.items():

    df[feature] = df["complaint_text"].apply(
        lambda x: contains_any(x, words)
    )


# ============================================================
# 4. DURATION
# ============================================================

def get_duration(text):

    if any(x in text for x in [
        "chronic",
        "longstanding",
        "long-standing",
        "months",
        "years"
    ]):
        return 4

    if any(x in text for x in [
        "days",
        "for 2 days",
        "for 3 days",
        "for 4 days",
        "for 5 days",
        "for 6 days",
        "for 7 days"
    ]):
        return 3

    if "yesterday" in text:
        return 2

    if any(x in text for x in [
        "today",
        "sudden",
        "acute",
        "hours",
        "this morning",
        "this evening"
    ]):
        return 1

    return 0


df["symptom_duration"] = (
    df["complaint_text"].apply(get_duration)
)


# ============================================================
# 5. ENCODE SEX
# ============================================================

with open(
    "triage_website_encoders.pkl",
    "rb"
) as f:

    encoders = pickle.load(f)


sex_encoder = encoders["sex_encoder"]

df["sex"] = (
    df["sex"]
    .fillna("unknown")
    .astype(str)
    .str.lower()
)

df["sex_encoded"] = sex_encoder.transform(
    df["sex"]
)


# ============================================================
# 6. ENCODE MENTAL STATUS
# ============================================================

mental_map = encoders["mental_status_map"]

df["mental_status_encoded"] = (
    df["mental_status_triage"]
    .str.lower()
    .map(mental_map)
)

df = df.dropna(
    subset=["mental_status_encoded"]
)

df["mental_status_encoded"] = (
    df["mental_status_encoded"].astype(int)
)


# ============================================================
# 7. ENCODE MAIN COMPLAINT
# ============================================================

df["main_complaint_encoded"] = (
    df["chief_complaint_system"]
    .map(MAIN_COMPLAINT_ENCODED)
)


# ============================================================
# 8. LOAD FEATURE LIST
# ============================================================

with open(
    "triage_detailed_16_model_features.pkl",
    "rb"
) as f:

    features = pickle.load(f)


# ============================================================
# 9. LOAD MODEL
# ============================================================

with open(
    "triage_detailed_16_model.pkl",
    "rb"
) as f:

    model = pickle.load(f)


# ============================================================
# 10. CREATE TEST SET
# ============================================================

X = df[features]

y = df["triage_acuity"]

_, X_test, _, y_test = train_test_split(

    X,
    y,

    test_size=0.20,

    random_state=42,

    stratify=y
)


# ============================================================
# 11. PREDICT ESI
# ============================================================

predicted_esi = model.predict(X_test) + 1


# ============================================================
# 12. CONVERT ESI → WEBSITE OUTCOME
# ============================================================

def convert_to_website_outcome(esi):

    if esi in [1, 2]:
        return "Emergency"

    elif esi == 3:
        return "Hospital Visit Required"

    elif esi == 4:
        return "Teleconsultation"

    elif esi == 5:
        return "Self Care"


actual_outcomes = y_test.apply(
    convert_to_website_outcome
)

predicted_outcomes = pd.Series(
    predicted_esi,
    index=y_test.index
).apply(
    convert_to_website_outcome
)


# ============================================================
# 13. EVALUATE FOUR OUTCOMES
# ============================================================

accuracy = accuracy_score(
    actual_outcomes,
    predicted_outcomes
)

print("\n========================================")
print("FOUR-OUTCOME WEBSITE MODEL")
print("========================================")

print("\nAccuracy:", accuracy)


print("\nClassification Report:")

print(
    classification_report(
        actual_outcomes,
        predicted_outcomes,
        labels=[
            "Emergency",
            "Hospital Visit Required",
            "Teleconsultation",
            "Self Care"
        ]
    )
)


# ============================================================
# 14. CONFUSION MATRIX
# ============================================================

labels = [
    "Emergency",
    "Hospital Visit Required",
    "Teleconsultation",
    "Self Care"
]

print("\nConfusion Matrix:")

matrix = confusion_matrix(
    actual_outcomes,
    predicted_outcomes,
    labels=labels
)

print(
    pd.DataFrame(
        matrix,
        index=labels,
        columns=labels
    )
)


# ============================================================
# 15. ACTUAL VS PREDICTED COUNTS
# ============================================================

print("\nActual outcome distribution:")

print(
    actual_outcomes.value_counts()
)


print("\nPredicted outcome distribution:")

print(
    predicted_outcomes.value_counts()
)