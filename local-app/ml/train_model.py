import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import pickle
import os

def train_and_save_model():
    data = {
        'fever':   [1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1,
                    1, 1, 0, 0, 0, 1, 0, 1, 1, 0],
        'cough':   [1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0,
                    1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
        'fatigue': [1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1,
                    1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
        'headache':[0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0,
                    0, 1, 0, 0, 1, 0, 0, 1, 1, 0],
        'disease': ['Flu','Flu','Flu','Cold','Cold','Migraine','Migraine','Cold',
                    'Flu','Flu','Cold','Migraine','Flu','Migraine','Cold','Migraine',
                    'Flu','Migraine','Migraine','Flu',
                    'Flu','Migraine','Cold','Cold','Migraine','Flu','Cold','Migraine','Flu','Flu']
    }

    df = pd.DataFrame(data)
    X = df[['fever', 'cough', 'fatigue', 'headache']]
    y = df['disease']

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)

    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)

    print(f"Model trained and saved to {model_path}")
    return model

if __name__ == '__main__':
    train_and_save_model()
