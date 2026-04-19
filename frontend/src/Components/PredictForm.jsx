import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const FIELDS = [
  { key: "pm25",  label: "PM2.5",  unit: "µg/m³", min: 0,   max: 500, step: 0.1,  default: 60  },
  { key: "pm10",  label: "PM10",   unit: "µg/m³", min: 0,   max: 600, step: 0.1,  default: 100 },
  { key: "no",    label: "NO",     unit: "µg/m³", min: 0,   max: 200, step: 0.1,  default: 10  },
  { key: "no2",   label: "NO₂",    unit: "µg/m³", min: 0,   max: 200, step: 0.1,  default: 30  },
  { key: "nh3",   label: "NH₃",    unit: "µg/m³", min: 0,   max: 200, step: 0.1,  default: 15  },
  { key: "so2",   label: "SO₂",    unit: "µg/m³", min: 0,   max: 200, step: 0.1,  default: 10  },
  { key: "co",    label: "CO",     unit: "mg/m³", min: 0,   max: 50,  step: 0.01, default: 1   },
  { key: "ozone", label: "Ozone",  unit: "µg/m³", min: 0,   max: 300, step: 0.1,  default: 40  },
];

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

export default function PredictForm({ setResult, setLoading, loading }) {
  const [stations, setStations]   = useState([]);
  const [station, setStation]     = useState("");
  const [month, setMonth]         = useState(1);
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [values, setValues]       = useState(
    Object.fromEntries(FIELDS.map(f => [f.key, f.default]))
  );
  const [error, setError] = useState("");

  // Fetch stations from backend on mount
  useEffect(() => {
    axios.get(`${API}/stations`)
      .then(res => {
        setStations(res.data.stations);
        setStation(res.data.stations[0]);
      })
      .catch(() => setError("⚠️ Could not connect to backend. Make sure it is running."));
  }, []);

  const handleChange = (key, val) => {
    setValues(prev => ({ ...prev, [key]: parseFloat(val) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post(`${API}/predict`, {
        station,
        ...values,
        month,
        day_of_week: dayOfWeek,
      });
      setResult(res.data);
    } catch {
      setError("Prediction failed. Please check your inputs or backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-lg p-6 md:p-8 space-y-6"
    >
      <h2 className="text-xl font-semibold text-gray-700">Enter Pollutant Values</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Station + Month + Day row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Station */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Station</label>
          <select
            value={station}
            onChange={e => setStation(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {stations.map(s => (
              <option key={s} value={s}>{s.replace(",Mumbai-IITM","").replace(",Mumbai-MPCB","")}</option>
            ))}
          </select>
        </div>

        {/* Month */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Month</label>
          <select
            value={month}
            onChange={e => setMonth(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </div>

        {/* Day of Week */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Day of Week</label>
          <select
            value={dayOfWeek}
            onChange={e => setDayOfWeek(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {DAYS.map((d, i) => (
              <option key={d} value={i}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pollutant sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {FIELDS.map(f => (
          <div key={f.key} className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-600">
                {f.label}
                <span className="text-xs text-gray-400 ml-1">({f.unit})</span>
              </label>
              <span className="text-sm font-bold text-indigo-600">{values[f.key]}</span>
            </div>
            <input
              type="range"
              min={f.min}
              max={f.max}
              step={f.step}
              value={values[f.key]}
              onChange={e => handleChange(f.key, e.target.value)}
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>{f.min}</span>
              <span>{f.max}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !station}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-3 rounded-xl transition-colors text-base"
      >
        {loading ? "Predicting..." : "🔍 Predict AQI"}
      </button>
    </form>
  );
}