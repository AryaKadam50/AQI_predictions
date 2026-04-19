import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import pickle
import os

# ── 1. Load ──────────────────────────────────────────────────────────────────
df = pd.read_csv('../dataset/MumbaiData.csv')

# ── 2. Drop unwanted columns ──────────────────────────────────────────────────
drop_cols = [
    'Unnamed: 0', 'City',           # redundant
    'FromDate', 'ToDate',           # redundant with Date
    'CH4', 'CO2', 'BlackCarbon',    # mostly empty
    'Benzene',                      # mostly empty
    'I1(PM2.5)', 'I2(PM10)', 'I3(NO)', 'I4(NO2)',   # sub-index cols
    'I5(NH3)', 'I6(SO2)', 'I7(CO)',
    'I1(PM2.5).1', 'I2(PM10).1', 'I3(NO).1', 'I4(NO2).1',
    'I5(NH3).1', 'I6(SO2).1', 'I7(CO).1',
]
df.drop(columns=drop_cols, inplace=True)

# ── 3. Parse date & extract time features ────────────────────────────────────
df['Date'] = pd.to_datetime(df['Date'], dayfirst=True)
df['Month']     = df['Date'].dt.month
df['DayOfWeek'] = df['Date'].dt.dayofweek

def get_season(month):
    if month in [12, 1, 2]:  return 0   # Winter
    elif month in [3, 4, 5]: return 1   # Summer
    elif month in [6, 7, 8, 9]: return 2 # Monsoon
    else:                    return 3   # Post-Monsoon

df['Season'] = df['Month'].apply(get_season)
df.drop(columns=['Date'], inplace=True)

# ── 4. Encode station names ───────────────────────────────────────────────────
le = LabelEncoder()
df['Station_enc'] = le.fit_transform(df['Station'])
df.drop(columns=['Station'], inplace=True)

# ── 5. Fill missing values with column mean ───────────────────────────────────
feature_cols = ['PM2.5', 'PM10', 'NO', 'NO2', 'NH3', 'SO2', 'CO', 'Ozone']
for col in feature_cols:
    df[col] = df[col].fillna(df[col].mean())

# ── 6. Drop rows where AQI is missing (target) ───────────────────────────────
df.dropna(subset=['AQI'], inplace=True)
print(f"Rows after cleaning: {len(df)}")

# ── 7. Train/test split ───────────────────────────────────────────────────────
FEATURES = ['Station_enc', 'PM2.5', 'PM10', 'NO', 'NO2', 'NH3', 'SO2', 'CO', 'Ozone', 'Month', 'DayOfWeek', 'Season']
TARGET   = 'AQI'

X = df[FEATURES]
y = df[TARGET]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ── 8. Train model ────────────────────────────────────────────────────────────
model = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

# ── 9. Evaluate ───────────────────────────────────────────────────────────────
y_pred = model.predict(X_test)
print(f"MAE  : {mean_absolute_error(y_test, y_pred):.2f}")
print(f"RMSE : {np.sqrt(mean_squared_error(y_test, y_pred)):.2f}")
print(f"R²   : {r2_score(y_test, y_pred):.4f}")

# ── 10. Save model and encoder ────────────────────────────────────────────────
os.makedirs('model', exist_ok=True)
with open('model/aqi_model.pkl', 'wb') as f:
    pickle.dump(model, f)

with open('model/encoder.pkl', 'wb') as f:
    pickle.dump(le, f)

print("✅ Model and encoder saved to model/")
print("Stations in encoder:", list(le.classes_))