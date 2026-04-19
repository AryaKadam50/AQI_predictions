import pickle
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Load model and encoder ────────────────────────────────────────────────────
with open('model/aqi_model.pkl', 'rb') as f:
    model = pickle.load(f)

with open('model/encoder.pkl', 'rb') as f:
    le = pickle.load(f)

# ── App setup ─────────────────────────────────────────────────────────────────
app = FastAPI(title="Mumbai AQI Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── AQI helpers ───────────────────────────────────────────────────────────────
def get_aqi_category(aqi: float) -> dict:
    if aqi <= 50:
        return {"category": "Good", "color": "#00C853", "advice": "Air quality is good. Enjoy outdoor activities!"}
    elif aqi <= 100:
        return {"category": "Satisfactory", "color": "#64DD17", "advice": "Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exertion."}
    elif aqi <= 200:
        return {"category": "Moderate", "color": "#FFD600", "advice": "Members of sensitive groups may experience health effects. Consider reducing outdoor activity."}
    elif aqi <= 300:
        return {"category": "Poor", "color": "#FF6D00", "advice": "Everyone may begin to experience health effects. Avoid prolonged outdoor exertion."}
    elif aqi <= 400:
        return {"category": "Very Poor", "color": "#DD2C00", "advice": "Health alert! Everyone may experience serious health effects. Stay indoors."}
    else:
        return {"category": "Severe", "color": "#6200EA", "advice": "Emergency conditions. Everyone is likely to be affected. Avoid all outdoor activity."}

def get_season(month: int) -> int:
    if month in [12, 1, 2]:         return 0   # Winter
    elif month in [3, 4, 5]:        return 1   # Summer
    elif month in [6, 7, 8, 9]:     return 2   # Monsoon
    else:                           return 3   # Post-Monsoon

# ── Request / Response schemas ────────────────────────────────────────────────
class PredictRequest(BaseModel):
    station: str
    pm25: float
    pm10: float
    no: float
    no2: float
    nh3: float
    so2: float
    co: float
    ozone: float
    month: int       # 1–12
    day_of_week: int # 0=Mon, 6=Sun

class PredictResponse(BaseModel):
    aqi: float
    category: str
    color: str
    advice: str

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "Mumbai AQI Prediction API is running ✅"}

@app.get("/stations")
def get_stations():
    """Returns the list of all 17 Mumbai stations."""
    return {"stations": list(le.classes_)}

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    """Predicts AQI for given station and pollutant values."""
    
    # Validate station
    if req.station not in le.classes_:
        raise HTTPException(status_code=400, detail=f"Unknown station: {req.station}")

    # Encode station
    station_enc = int(le.transform([req.station])[0])
    season      = get_season(req.month)

    # Build feature vector — must match training order:
    # ['Station_enc', 'PM2.5', 'PM10', 'NO', 'NO2', 'NH3', 'SO2', 'CO', 'Ozone', 'Month', 'DayOfWeek', 'Season']
    features = np.array([[
        station_enc,
        req.pm25,
        req.pm10,
        req.no,
        req.no2,
        req.nh3,
        req.so2,
        req.co,
        req.ozone,
        req.month,
        req.day_of_week,
        season
    ]])

    aqi = float(round(model.predict(features)[0], 2))
    aqi = max(0, aqi)  # clamp negative predictions

    info = get_aqi_category(aqi)

    return PredictResponse(
        aqi=aqi,
        category=info["category"],
        color=info["color"],
        advice=info["advice"]
    )