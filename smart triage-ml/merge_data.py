import pandas as pd

# Load files
train = pd.read_csv("data/train.csv")
chief = pd.read_csv("data/chief_complaints.csv")
history = pd.read_csv("data/patient_history.csv")

print("Train shape:", train.shape)
print("Chief complaints shape:", chief.shape)
print("Patient history shape:", history.shape)

# Check matching patient IDs
print("\nMatching IDs:")
print("Train → Chief:",
      train["patient_id"].isin(chief["patient_id"]).sum())

print("Train → History:",
      train["patient_id"].isin(history["patient_id"]).sum())

# Merge chief complaints
df = train.merge(
    chief[["patient_id", "chief_complaint_raw"]],
    on="patient_id",
    how="left"
)

# Merge medical history
history_columns = [
    "patient_id",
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

df = df.merge(
    history[history_columns],
    on="patient_id",
    how="left"
)

print("\nFinal merged shape:", df.shape)

print("\nMissing chief complaints:",
      df["chief_complaint_raw"].isna().sum())

print("\nMissing history values:")
print(df[history_columns[1:]].isna().sum().sum())

print("\nFirst 5 rows:")
print(df.head())

# Save merged dataset
df.to_csv("data/merged_train.csv", index=False)

print("\n================================")
print("MERGED DATA SAVED")
print("================================")
print("data/merged_train.csv")
