import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from xgboost import XGBClassifier


# ==========================================
# 1. LOAD DATA
# ==========================================

df = pd.read_csv("data/merged_train.csv")

print("Dataset shape:", df.shape)


# ==========================================
# 2. CLEAN CHIEF COMPLAINT TEXT
# ==========================================

complaints = (
    df["chief_complaint_raw"]
    .fillna("")
    .astype(str)
    .str.lower()
)


# ==========================================
# 3. HELPER FUNCTION
# ==========================================

def contains_any(text, keywords):
    return int(any(keyword in text for keyword in keywords))


# ==========================================
# 4. EXTRACT WEBSITE SYMPTOMS
# ==========================================

# Fever
df["fever"] = complaints.apply(
    lambda x: contains_any(x, [
        "fever",
        "febrile",
        "high temperature"
    ])
)


# Headache
df["headache"] = complaints.apply(
    lambda x: contains_any(x, [
        "headache",
        "head pain",
        "migraine",
        "thunderclap headache"
    ])
)


# Body / muscle pain
df["body_muscle_pain"] = complaints.apply(
    lambda x: contains_any(x, [
        "muscle pain",
        "muscle ache",
        "muscle soreness",
        "muscle strain",
        "muscular pain",
        "myalgia",
        "body ache",
        "bodyache",
        "generalised muscle soreness",
        "generalized muscle soreness",
        "musculoskeletal",
        "back pain",
        "low back pain",
        "shoulder pain",
        "limb pain",
        "extremity pain",
        "joint pain"
    ])
)


# Breathing difficulty
df["breathing_difficulty"] = complaints.apply(
    lambda x: contains_any(x, [
        "difficulty breathing",
        "breathing difficulty",
        "shortness of breath",
        "short of breath",
        "breathlessness",
        "dyspnea",
        "dyspnoea",
        "respiratory distress",
        "trouble breathing",
        "unable to breathe"
    ])
)


# Vomiting
df["vomiting"] = complaints.apply(
    lambda x: contains_any(x, [
        "vomiting",
        "vomit",
        "emesis"
    ])
)


# Diarrhea
df["diarrhea"] = complaints.apply(
    lambda x: contains_any(x, [
        "diarrhea",
        "diarrhoea",
        "loose stool",
        "loose stools",
        "watery stool"
    ])
)


# Fatigue
df["fatigue"] = complaints.apply(
    lambda x: contains_any(x, [
        "fatigue",
        "fatigued",
        "weakness",
        "weak",
        "tired",
        "tiredness",
        "exhaustion",
        "exhausted",
        "malaise"
    ])
)


# Chest pain
df["chest_pain"] = complaints.apply(
    lambda x: contains_any(x, [
        "chest pain",
        "chest discomfort",
        "chest pressure",
        "chest tightness",
        "pleuritic chest pain",
        "exertional chest pain",
        "chest wall pain"
    ])
)


# Dizziness
df["dizziness"] = complaints.apply(
    lambda x: contains_any(x, [
        "dizziness",
        "dizzy",
        "lightheaded",
        "light-headed",
        "vertigo",
        "near-syncope",
        "near syncope",
        "fainting",
        "fainted",
        "syncope"
    ])
)


# Abdominal pain
df["abdominal_pain"] = complaints.apply(
    lambda x: contains_any(x, [
        "abdominal pain",
        "abdomen pain",
        "stomach pain",
        "belly pain",
        "abdominal cramping",
        "abdominal cramps",
        "stomach ache",
        "stomachache",
        "epigastric pain"
    ])
)


# ==========================================
# 5. SYMPTOM DURATION
# ==========================================

def get_duration(text):

    # Acute / very recent
    if any(k in text for k in [
        "onset today",
        "today",
        "sudden",
        "acute",
        "over hours",
        "worsening over hours"
    ]):
        return 1

    # Yesterday
    if "yesterday" in text:
        return 2

    # Several days
    if any(k in text for k in [
        "for 2 days",
        "for 3 days",
        "for 4 days",
        "for 5 days",
        "for 6 days",
        "for 7 days",
        "days"
    ]):
        return 3

    # Long-term
    if any(k in text for k in [
        "chronic",
        "longstanding",
        "long-standing",
        "months",
        "years"
    ]):
        return 4

    # Unknown
    return 0


df["symptom_duration"] = complaints.apply(get_duration)


# ==========================================
# 6. ENCODE SEX
# ==========================================

sex_encoder = LabelEncoder()

df["sex"] = (
    df["sex"]
    .fillna("unknown")
    .astype(str)
)

df["sex_encoded"] = sex_encoder.fit_transform(df["sex"])


# ==========================================
# 7. WEBSITE FEATURES
# ==========================================

features = [
    "fever",
    "headache",
    "body_muscle_pain",
    "breathing_difficulty",
    "vomiting",
    "diarrhea",
    "fatigue",
    "chest_pain",
    "dizziness",
    "abdominal_pain",
    "age",
    "sex_encoded",
    "symptom_duration"
]


X = df[features]


# ==========================================
# 8. TARGET
# ==========================================

# Original target:
# 1 = ESI 1
# 2 = ESI 2
# 3 = ESI 3
# 4 = ESI 4
# 5 = ESI 5
#
# XGBoost requires:
# 0, 1, 2, 3, 4
#
# Therefore subtract 1 during training.

y = df["triage_acuity"] - 1


# ==========================================
# 9. CHECK FEATURES
# ==========================================

print("\n================================")
print("SYMPTOM COUNTS")
print("================================")

for feature in [
    "fever",
    "headache",
    "body_muscle_pain",
    "breathing_difficulty",
    "vomiting",
    "diarrhea",
    "fatigue",
    "chest_pain",
    "dizziness",
    "abdominal_pain"
]:
    print(feature, ":", X[feature].sum())


print("\n================================")
print("DURATION COUNTS")
print("================================")

print(
    X["symptom_duration"]
    .value_counts()
    .sort_index()
)


# ==========================================
# 10. TRAIN / TEST SPLIT
# ==========================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)


print("\n================================")
print("DATA SPLIT")
print("================================")

print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))


# ==========================================
# 11. XGBOOST MODEL
# ==========================================

model = XGBClassifier(
    objective="multi:softprob",
    num_class=5,
    n_estimators=300,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    eval_metric="mlogloss",
    random_state=42
)


# ==========================================
# 12. TRAIN MODEL
# ==========================================

print("\n================================")
print("TRAINING XGBOOST")
print("================================")

model.fit(X_train, y_train)


# ==========================================
# 13. PREDICTION
# ==========================================

y_pred = model.predict(X_test)


# ==========================================
# 14. CONVERT PREDICTIONS BACK TO ESI 1-5
# ==========================================

y_test_actual = y_test + 1
y_pred_actual = y_pred + 1


# ==========================================
# 15. MODEL RESULTS
# ==========================================

accuracy = accuracy_score(
    y_test_actual,
    y_pred_actual
)

print("\n================================")
print("MODEL RESULTS")
print("================================")

print("Accuracy:", accuracy)

print("\nClassification Report:")

print(
    classification_report(
        y_test_actual,
        y_pred_actual,
        labels=[1, 2, 3, 4, 5]
    )
)


print("\nConfusion Matrix:")

print(
    confusion_matrix(
        y_test_actual,
        y_pred_actual,
        labels=[1, 2, 3, 4, 5]
    )
)


# ==========================================
# 16. FEATURE IMPORTANCE
# ==========================================

importance = pd.DataFrame({
    "feature": features,
    "importance": model.feature_importances_
})

importance = importance.sort_values(
    by="importance",
    ascending=False
)


print("\n================================")
print("FEATURE IMPORTANCE")
print("================================")

print(
    importance.to_string(index=False)
)


# ==========================================
# 17. SAVE MODEL
# ==========================================

joblib.dump(
    model,
    "triage_xgboost_website.pkl"
)

joblib.dump(
    sex_encoder,
    "sex_encoder_website.pkl"
)

joblib.dump(
    features,
    "features_website.pkl"
)


# ==========================================
# 18. DONE
# ==========================================

print("\n================================")
print("FILES SAVED SUCCESSFULLY")
print("================================")

print("triage_xgboost_website.pkl")
print("sex_encoder_website.pkl")
print("features_website.pkl")

print("\nTraining completed successfully!")