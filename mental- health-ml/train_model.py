import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, LabelEncoder
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

from xgboost import XGBClassifier


# ============================================================
# 1. LOAD DATASET
# ============================================================

df = pd.read_csv("dataset/student_mental_health.csv")

print("Dataset shape:", df.shape)


# ============================================================
# 2. CREATE SCREENING SCORE
# ============================================================

stress_map = {
    "Low": 0,
    "Medium": 1,
    "High": 2
}

sleep_map = {
    "Good": 0,
    "Average": 1,
    "Poor": 2
}

df["stress_risk"] = df["stress_level"].map(stress_map)
df["sleep_risk"] = df["sleep_quality"].map(sleep_map)


def normalize(series, min_value, max_value):
    return (series - min_value) / (max_value - min_value)


df["anxiety_risk"] = normalize(
    df["anxiety_score"], 1, 10
)

df["depression_risk"] = normalize(
    df["depression_score"], 1, 10
)

df["academic_pressure_risk"] = normalize(
    df["academic_pressure_score"], 1, 10
)

df["financial_stress_risk"] = normalize(
    df["financial_stress_score"], 1, 10
)

# Higher social support = lower risk
df["social_support_risk"] = 1 - normalize(
    df["social_support_score"], 1, 10
)

df["sleep_quality_risk"] = df["sleep_risk"] / 2
df["stress_level_risk"] = df["stress_risk"] / 2

df["sleep_hours_risk"] = 1 - normalize(
    df["daily_sleep_hours"],
    df["daily_sleep_hours"].min(),
    df["daily_sleep_hours"].max()
)

df["screen_time_risk"] = normalize(
    df["screen_time_hours"],
    df["screen_time_hours"].min(),
    df["screen_time_hours"].max()
)

df["physical_activity_risk"] = 1 - normalize(
    df["physical_activity_hours"],
    df["physical_activity_hours"].min(),
    df["physical_activity_hours"].max()
)


# ============================================================
# 3. CREATE FOUR-CLASS TARGET
# ============================================================

df["screening_score"] = (
    0.15 * df["anxiety_risk"] +
    0.15 * df["depression_risk"] +
    0.15 * df["academic_pressure_risk"] +
    0.10 * df["financial_stress_risk"] +
    0.10 * df["stress_level_risk"] +
    0.10 * df["social_support_risk"] +
    0.10 * df["sleep_quality_risk"] +
    0.05 * df["sleep_hours_risk"] +
    0.05 * df["screen_time_risk"] +
    0.05 * df["physical_activity_risk"]
)

df["mental_health_status"] = pd.qcut(
    df["screening_score"],
    q=4,
    labels=[
        "Stable",
        "Mild Concern",
        "Moderate Concern",
        "High Concern"
    ]
)


# ============================================================
# 4. DEFINE MODEL FEATURES
# ============================================================

features = [
    "daily_study_hours",
    "daily_sleep_hours",
    "sleep_quality",
    "screen_time_hours",
    "physical_activity_hours",
    "academic_pressure_score",
    "stress_level",
    "anxiety_score",
    "depression_score",
    "financial_stress_score",
    "social_support_score"
]

X = df[features]
y = df["mental_health_status"]


# ============================================================
# 5. ENCODE TARGET
# ============================================================

label_encoder = LabelEncoder()

y_encoded = label_encoder.fit_transform(y)

print("\nTarget classes:")
for number, label in enumerate(label_encoder.classes_):
    print(number, "=", label)


# ============================================================
# 6. TRAIN / TEST SPLIT
# ============================================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y_encoded,
    test_size=0.20,
    random_state=42,
    stratify=y_encoded
)

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))


# ============================================================
# 7. PREPROCESSING
# ============================================================

categorical_features = [
    "sleep_quality",
    "stress_level"
]

numeric_features = [
    "daily_study_hours",
    "daily_sleep_hours",
    "screen_time_hours",
    "physical_activity_hours",
    "academic_pressure_score",
    "anxiety_score",
    "depression_score",
    "financial_stress_score",
    "social_support_score"
]

preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_features
        ),
        (
            "numeric",
            "passthrough",
            numeric_features
        )
    ]
)


# ============================================================
# 8. XGBOOST MODEL
# ============================================================

model = XGBClassifier(
    objective="multi:softprob",
    num_class=4,
    n_estimators=300,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42,
    eval_metric="mlogloss"
)


# ============================================================
# 9. CREATE PIPELINE
# ============================================================

pipeline = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("model", model)
    ]
)


# ============================================================
# 10. TRAIN
# ============================================================

print("\nTraining XGBoost...")

pipeline.fit(X_train, y_train)

print("Training completed.")


# ============================================================
# 11. PREDICTIONS
# ============================================================

y_pred = pipeline.predict(X_test)


# ============================================================
# 12. EVALUATION
# ============================================================

accuracy = accuracy_score(y_test, y_pred)

print("\n========================================")
print("MODEL RESULTS")
print("========================================")

print("\nAccuracy:")
print(f"{accuracy:.4f}")

print("\nAccuracy percentage:")
print(f"{accuracy * 100:.2f}%")


print("\nClassification Report:")

print(
    classification_report(
        y_test,
        y_pred,
        target_names=label_encoder.classes_
    )
)


print("\nConfusion Matrix:")

cm = confusion_matrix(y_test, y_pred)

print(cm)


# ============================================================
# 13. SAVE MODEL
# ============================================================

joblib.dump(
    pipeline,
    "mental_health_xgboost.pkl"
)

joblib.dump(
    label_encoder,
    "label_encoder.pkl"
)

print("\n========================================")
print("MODEL SAVED")
print("========================================")

print("mental_health_xgboost.pkl")
print("label_encoder.pkl")