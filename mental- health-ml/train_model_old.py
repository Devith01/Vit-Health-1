import pandas as pd

df = pd.read_csv("dataset/student_mental_health.csv")

columns_to_check = [
    "stress_level",
    "anxiety_score",
    "depression_score",
    "academic_pressure_score",
    "financial_stress_score",
    "social_support_score",
    "sleep_quality",
    "burnout_level"
]

for column in columns_to_check:
    print("\n==============================")
    print(column)
    print("==============================")
    print(df[column].value_counts().sort_index())