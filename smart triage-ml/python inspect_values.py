import pandas as pd

df = pd.read_csv("data/merged_train.csv")

columns = [
    "mental_status_triage",
    "pain_location",
    "chief_complaint_system",
    "gcs_total",
    "pain_score"
]

for col in columns:

    print("\n================================")
    print(col)
    print("================================")

    print("Unique values:")

    if df[col].nunique() <= 30:
        print(df[col].value_counts(dropna=False))
    else:
        print("Number of unique values:", df[col].nunique())
        print(df[col].head(20).tolist())


print("\n================================")
print("SAMPLE CHIEF COMPLAINTS")
print("================================")

print(
    df["patient_id"]
    .head(10)
)

chief = pd.read_csv("data/chief_complaints.csv")

print(
    chief["chief_complaint_raw"]
    .head(30)
    .to_string(index=False)
)
