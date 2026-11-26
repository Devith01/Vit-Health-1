import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from xgboost import XGBClassifier


# ==========================================
# 1. LOAD MERGED DATA
# ==========================================

df = pd.read_csv("data/merged_train.csv")

print("Dataset shape:", df.shape)


# ==========================================
# 2. SELECT FEATURES
# ==========================================

features = [
    # Basic information
    "age",
    "sex",

    # Arrival / complaint information
    "arrival_mode",
    "pain_location",
    "mental_status_triage",
    "chief_complaint_system",

    # Existing medical history / utilization
    "num_prior_ed_visits_12m",
    "num_prior_admissions_12m",
    "num_active_medications",
    "num_comorbidities",

    # Vital signs
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "respiratory_rate",
    "temperature_c",
    "spo2",

    # Consciousness / pain
    "gcs_total",
    "pain_score",

    # Body measurements
    "weight_kg",
    "height_cm",
    "bmi",

    # Medical history
    "hx_hypertension",
    "hx_diabetes_type2",
    "hx_diabetes_type1",
    "hx_asthma",
    "hx_copd",
    "hx_heart_failure",
    "hx_atrial_fibrillation",
    "hx_ckd",
    "hx_liver_disease",
    "hx_malignancy",
    "hx_obesity",
    "hx_depression",
    "hx_anxiety",
    "hx_dementia",
    "hx_epilepsy",
    "hx_hypothyroidism",
    "hx_hyperthyroidism",
    "hx_hiv",
    "hx_coagulopathy",
    "hx_immunosuppressed",
    "hx_pregnant",
    "hx_substance_use_disorder",
    "hx_coronary_artery_disease",
    "hx_stroke_prior",
    "hx_peripheral_vascular_disease"
]

target = "triage_acuity"


# ==========================================
# 3. CHECK FEATURES
# ==========================================

missing_features = [
    col for col in features
    if col not in df.columns
]

if missing_features:
    print("Missing features:")
    print(missing_features)
    raise ValueError("Some selected features are missing.")

print("\nNumber of features:", len(features))


# ==========================================
# 4. PREPARE X AND Y
# ==========================================

X = df[features].copy()
y = df[target].copy()


# ==========================================
# 5. HANDLE MISSING VALUES
# ==========================================

categorical_columns = [
    "sex",
    "arrival_mode",
    "pain_location",
    "mental_status_triage",
    "chief_complaint_system"
]

numeric_columns = [
    col for col in features
    if col not in categorical_columns
]

# Numeric missing values
for col in numeric_columns:
    X[col] = X[col].fillna(X[col].median())

# Categorical missing values
for col in categorical_columns:
    X[col] = X[col].fillna("Unknown").astype(str)


# ==========================================
# 6. ENCODE CATEGORICAL VARIABLES
# ==========================================

encoders = {}

for col in categorical_columns:

    encoder = LabelEncoder()

    X[col] = encoder.fit_transform(X[col])

    encoders[col] = encoder


# ==========================================
# 7. TRAIN / TEST SPLIT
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
# 8. CONVERT TARGET 1-5 → 0-4
# ==========================================

y_train_xgb = y_train - 1
y_test_xgb = y_test - 1


# ==========================================
# 9. TRAIN XGBOOST
# ==========================================

print("\nTraining XGBoost model...")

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

model.fit(
    X_train,
    y_train_xgb
)


# ==========================================
# 10. PREDICTION
# ==========================================

predictions = model.predict(X_test)

predictions = predictions + 1


# ==========================================
# 11. EVALUATION
# ==========================================

accuracy = accuracy_score(
    y_test,
    predictions
)

print("\n================================")
print("MODEL RESULTS")
print("================================")

print("\nAccuracy:", accuracy)

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        predictions,
        labels=[1, 2, 3, 4, 5]
    )
)


print("\nConfusion Matrix:")

print(
    confusion_matrix(
        y_test,
        predictions,
        labels=[1, 2, 3, 4, 5]
    )
)


# ==========================================
# 12. FEATURE IMPORTANCE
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
print("TOP FEATURE IMPORTANCE")
print("================================")

print(importance.to_string(index=False))


# ==========================================
# 13. SAVE MODEL
# ==========================================

with open("triage_xgboost_final.pkl", "wb") as f:
    pickle.dump(model, f)


with open("encoders_final.pkl", "wb") as f:
    pickle.dump(encoders, f)


with open("features_final.pkl", "wb") as f:
    pickle.dump(features, f)


print("\n================================")
print("FILES SAVED")
print("================================")

print("triage_xgboost_final.pkl")
print("encoders_final.pkl")
print("features_final.pkl")