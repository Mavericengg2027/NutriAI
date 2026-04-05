import pandas as pd
from datasets import load_dataset
import os

print("Loading dataset Qiliang/symptom2disease...")
ds = load_dataset('Qiliang/symptom2disease')
df = pd.DataFrame(ds['train'])

label_mapping = {0: 'Psoriasis', 1: 'Impetingo', 2: 'Fungal infection', 3: 'Allergy', 4: 'Gastroesophageal reflux disease', 5: 'Peptic ulcer disease', 6: 'Dimorphic hemorrhoids(piles)', 7: 'Heartburn', 8: 'Cervical spondylosis', 9: 'Paralysis (brain hemorrhage)', 10: 'Jaundice', 11: 'Malaria', 12: 'Chicken pox', 13: 'Dengue', 14: 'Typhoid', 15: 'Hepatitis A', 16: 'Hepatitis B', 17: 'Hepatitis C', 18: 'Hepatitis D', 19: 'Hepatitis E', 20: 'Alcoholic hepatitis', 21: 'Tuberculosis', 22: 'Common Cold', 23: 'Pneumonia', 24: 'Acne'}

if 'label' in df.columns:
    df['disease'] = df['label'].map(label_mapping).fillna(df['label'].astype(str))

os.makedirs('backend/data', exist_ok=True)
df.to_csv('backend/data/symptom2disease.csv', index=False)
print("Saved to backend/data/symptom2disease.csv")
print(df.head())
