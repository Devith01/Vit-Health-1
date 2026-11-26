import pandas as pd
import numpy as np
import pickle

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from xgboost import XGBClassifier


# ============================================================
# 1. LOAD DATA
# ============================================================

DATA_PATH = "data/merged_train.csv"

df = pd.read_csv(DATA_PATH)

print("Original dataset:", df.shape)


# ============================================================
# 2. MAIN COMPLAINT CATEGORIES
# ============================================================

MAIN_COMPLAINT_MAP = {
    "Fever / Infection": "infectious",
    "Breathing Problem": "respiratory",
    "Chest / Heart Problem": "cardiovascular",
    "Stomach / Digestion Problem": "gastrointestinal",
    "Headache / Nerve Problem": "neurological",
    "Muscle / Bone / Joint Problem": "musculoskeletal",
    "Eye Problem": "ophthalmic",
    "Ear / Nose / Throat Problem": "ENT",
    "Urinary / Reproductive Problem": "genitourinary",
    "Injury / Accident": "trauma",
    "Skin Problem": "dermatological",
    "Mental / Emotional Problem": "psychiatric",
    "Hormone / Metabolism Problem": "endocrine"
}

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


# ============================================================
# 3. REMOVE "OTHER"
# ============================================================

df = df[
    df["chief_complaint_system"].isin(
        MAIN_COMPLAINT_ENCODED.keys()
    )
].copy()

print("After removing 'other':", df.shape)


# ============================================================
# 4. REMOVE UNKNOWN PAIN SCORES
# ============================================================

df = df[df["pain_score"] >= 0].copy()

print("After removing unknown pain:", df.shape)


# ============================================================
# 5. PREPARE COMPLAINT TEXT
# ============================================================

df["complaint_text"] = (
    df["chief_complaint_raw"]
    .fillna("")
    .astype(str)
    .str.lower()
)


def contains_any(text, keywords):
    return int(
        any(keyword in text for keyword in keywords)
    )


# ============================================================
# 6. EXTRACT 10 BASIC SYMPTOMS
# ============================================================

symptom_keywords = {

    "fever": [
        "fever",
        "febrile",
        "high temperature"
    ],

    "headache": [
        "headache",
        "head pain",
        "migraine",
        "thunderclap headache"
    ],

    "body_muscle_pain": [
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
    ],

    "breathing_difficulty": [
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
    ],

    "vomiting": [
        "vomiting",
        "vomit",
        "emesis"
    ],

    "diarrhea": [
        "diarrhea",
        "diarrhoea",
        "loose stool",
        "loose stools",
        "watery stool"
    ],

    "fatigue": [
        "fatigue",
        "fatigued",
        "weakness",
        "weak",
        "tired",
        "tiredness",
        "exhaustion",
        "exhausted",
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


for symptom, keywords in symptom_keywords.items():

    df[symptom] = df["complaint_text"].apply(
        lambda x: contains_any(x, keywords)
    )


# ============================================================
# 7. SYMPTOM DURATION
# ============================================================

def get_duration(text):

    text = text.lower()

    if any(word in text for word in [
        "chronic",
        "longstanding",
        "long-standing",
        "months",
        "years"
    ]):
        return 4

    elif any(word in text for word in [
        "days",
        "for 2 days",
        "for 3 days",
        "for 4 days",
        "for 5 days",
        "for 6 days",
        "for 7 days"
    ]):
        return 3

    elif "yesterday" in text:
        return 2

    elif any(word in text for word in [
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
# 8. SEX ENCODING
# ============================================================

df["sex"] = (
    df["sex"]
    .fillna("unknown")
    .astype(str)
    .str.lower()
)

sex_encoder = LabelEncoder()

df["sex_encoded"] = sex_encoder.fit_transform(
    df["sex"]
)

print("\nSex categories:")
print(list(sex_encoder.classes_))


# ============================================================
# 9. MENTAL STATUS ENCODING
# ============================================================

MENTAL_STATUS_MAP = {
    "alert": 0,
    "confused": 1,
    "drowsy": 2,
    "agitated": 3,
    "unresponsive": 4
}

df["mental_status_encoded"] = (
    df["mental_status_triage"]
    .str.lower()
    .map(MENTAL_STATUS_MAP)
)

df = df.dropna(
    subset=["mental_status_encoded"]
)

df["mental_status_encoded"] = (
    df["mental_status_encoded"]
    .astype(int)
)


# ============================================================
# 10. MAIN COMPLAINT ENCODING
# ============================================================

df["main_complaint_encoded"] = (
    df["chief_complaint_system"]
    .map(MAIN_COMPLAINT_ENCODED)
)


# ============================================================
# 11. DEFINE THE 13 BASIC INPUTS
# ============================================================

basic_features = [

    "age",
    "sex_encoded",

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

    "symptom_duration"
]


# ============================================================
# 12. DEFINE THE 3 OPTIONAL INPUTS
# ============================================================

optional_features = [

    "main_complaint_encoded",
    "mental_status_encoded",
    "pain_score"
]


# ============================================================
# 13. FINAL 16 FEATURES
# ============================================================

detailed_features = (
    basic_features +
    optional_features
)


# ============================================================
# 14. TARGET
# ============================================================
# Dataset:
# 1 = ESI 1
# 2 = ESI 2
# 3 = ESI 3
# 4 = ESI 4
# 5 = ESI 5
#
# XGBoost requires:
# 0,1,2,3,4

y = df["triage_acuity"] - 1


# ============================================================
# 15. FUNCTION TO TRAIN MODEL
# ============================================================

def train_model(features, model_name):

    print("\n")
    print("=" * 60)
    print("TRAINING:", model_name)
    print("=" * 60)

    X = df[features]

    X_train, X_test, y_train, y_test = train_test_split(

        X,
        y,

        test_size=0.20,

        random_state=42,

        stratify=y
    )

    print("Features:", features)
    print("Training rows:", len(X_train))
    print("Testing rows:", len(X_test))


    # --------------------------------------------------------
    # XGBoost
    # --------------------------------------------------------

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


    print("\nTraining...")

    model.fit(
        X_train,
        y_train
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    predictions = model.predict(X_test)

    predictions = predictions + 1
    actual = y_test + 1


    # --------------------------------------------------------
    # Accuracy
    # --------------------------------------------------------

    accuracy = accuracy_score(
        actual,
        predictions
    )

    print("\nAccuracy:", accuracy)


    # --------------------------------------------------------
    # Classification report
    # --------------------------------------------------------

    print("\nClassification Report:")

    print(
        classification_report(
            actual,
            predictions,
            labels=[1, 2, 3, 4, 5]
        )
    )


    # --------------------------------------------------------
    # Confusion matrix
    # --------------------------------------------------------

    print("\nConfusion Matrix:")

    print(
        confusion_matrix(
            actual,
            predictions,
            labels=[1, 2, 3, 4, 5]
        )
    )


    # --------------------------------------------------------
    # Feature importance
    # --------------------------------------------------------

    importance = pd.DataFrame({

        "feature": features,

        "importance":
            model.feature_importances_

    }).sort_values(
        "importance",
        ascending=False
    )


    print("\nFeature Importance:")

    print(
        importance.to_string(
            index=False
        )
    )


    # --------------------------------------------------------
    # Save model
    # --------------------------------------------------------

    model_file = model_name + ".pkl"

    with open(
        model_file,
        "wb"
    ) as f:

        pickle.dump(
            model,
            f
        )


    # --------------------------------------------------------
    # Save feature list
    # --------------------------------------------------------

    feature_file = (
        model_name +
        "_features.pkl"
    )

    with open(
        feature_file,
        "wb"
    ) as f:

        pickle.dump(
            features,
            f
        )


    print("\nSaved:")
    print(model_file)
    print(feature_file)


    return model


# ============================================================
# 16. TRAIN BASIC 13-INPUT MODEL
# ============================================================

basic_model = train_model(

    basic_features,

    "triage_basic_13_model"
)


# ============================================================
# 17. TRAIN DETAILED 16-INPUT MODEL
# ============================================================

detailed_model = train_model(

    detailed_features,

    "triage_detailed_16_model"
)


# ============================================================
# 18. SAVE ENCODERS / MAPPINGS
# ============================================================

encoders = {

    "sex_encoder":
        sex_encoder,

    "main_complaint_map":
        MAIN_COMPLAINT_MAP,

    "main_complaint_encoded":
        MAIN_COMPLAINT_ENCODED,

    "mental_status_map":
        MENTAL_STATUS_MAP
}


with open(
    "triage_website_encoders.pkl",
    "wb"
) as f:

    pickle.dump(
        encoders,
        f
    )


# ============================================================
# 19. SAVE EVERYTHING
# ============================================================

print("\n")
print("=" * 60)
print("TRAINING COMPLETE")
print("=" * 60)

print("\nFiles created:")

print("1. triage_basic_13_model.pkl")
print("2. triage_basic_13_model_features.pkl")
print("3. triage_detailed_16_model.pkl")
print("4. triage_detailed_16_model_features.pkl")
print("5. triage_website_encoders.pkl")

print("\nBasic model inputs:", len(basic_features))
print("Detailed model inputs:", len(detailed_features))

print("\nBasic model:")
print("13 inputs → XGBoost → ESI 1-5")

print("\nDetailed model:")
print("16 inputs → XGBoost → ESI 1-5")

print("\nDone!")