import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report

from xgboost import XGBClassifier


# ==========================================
# 1. LOAD DATA
# ==========================================

print("Loading dataset...")

train = pd.read_csv("data/train.csv")

print("Dataset shape:", train.shape)


# ==========================================
# 2. SELECT FEATURES
# ==========================================

features = [
    "age",
    "sex",
    "arrival_mode",
    "pain_location",
    "mental_status_triage",
    "chief_complaint_system",
    "num_prior_ed_visits_12m",
    "num_prior_admissions_12m",
    "num_active_medications",
    "num_comorbidities",
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "respiratory_rate",
    "temperature_c",
    "spo2",
    "gcs_total",
    "pain_score",
    "weight_kg",
    "height_cm",
    "bmi"
]

target = "triage_acuity"


# ==========================================
# 3. CREATE DATAFRAME
# ==========================================

data = train[features + [target]].copy()

print("\nSelected features:")
print(features)


# ==========================================
# 4. HANDLE MISSING VALUES
# ==========================================

numeric_columns = [
    "age",
    "num_prior_ed_visits_12m",
    "num_prior_admissions_12m",
    "num_active_medications",
    "num_comorbidities",
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "respiratory_rate",
    "temperature_c",
    "spo2",
    "gcs_total",
    "pain_score",
    "weight_kg",
    "height_cm",
    "bmi"
]

categorical_columns = [
    "sex",
    "arrival_mode",
    "pain_location",
    "mental_status_triage",
    "chief_complaint_system"
]


for column in numeric_columns:
    data[column] = data[column].fillna(data[column].median())


for column in categorical_columns:
    data[column] = data[column].fillna("Unknown")


# ==========================================
# 5. ENCODE CATEGORICAL VARIABLES
# ==========================================

encoders = {}

for column in categorical_columns:

    encoder = LabelEncoder()

    data[column] = encoder.fit_transform(
        data[column].astype(str)
    )

    encoders[column] = encoder


# ==========================================
# 6. SEPARATE X AND Y
# ==========================================

X = data[features]

y = data[target]


print("\nTarget distribution:")
print(y.value_counts().sort_index())


# ==========================================
# 7. CONVERT TARGET 1-5 → 0-4
# ==========================================

y = y - 1


# ==========================================
# 8. TRAIN / TEST SPLIT
# ==========================================

X_train, X_test, y_train, y_test = train_test_split(

    X,
    y,

    test_size=0.20,

    random_state=42,

    stratify=y
)


print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))


# ==========================================
# 9. CREATE XGBOOST MODEL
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
# 10. TRAIN
# ==========================================

print("\nTraining XGBoost...")

model.fit(
    X_train,
    y_train
)

print("Training completed!")


# ==========================================
# 11. PREDICTION
# ==========================================

predictions = model.predict(X_test)


# Convert 0-4 back to 1-5

predictions = predictions + 1

actual = y_test + 1


# ==========================================
# 12. EVALUATION
# ==========================================

accuracy = accuracy_score(
    actual,
    predictions
)

print("\n================================")
print("MODEL RESULTS")
print("================================")

print("Accuracy:", accuracy)

print("\nClassification Report:")

print(
    classification_report(
        actual,
        predictions
    )
)


# ==========================================
# 13. FEATURE IMPORTANCE
# ==========================================

importance = pd.Series(

    model.feature_importances_,

    index=features

).sort_values(
    ascending=False
)

print("\nFeature Importance:")
print(importance)


# ==========================================
# 14. SAVE MODEL
# ==========================================

joblib.dump(
    model,
    "triage_xgboost.pkl"
)

joblib.dump(
    encoders,
    "encoders.pkl"
)

joblib.dump(
    features,
    "features.pkl"
)


print("\n================================")
print("FILES SAVED")
print("================================")

print("triage_xgboost.pkl")
print("encoders.pkl")
print("features.pkl")