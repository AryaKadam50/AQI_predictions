export default function Header() {
  return (
    <header className="bg-white shadow-md">
      <div className="max-w-4xl mx-auto px-4 py-5 flex items-center gap-3">
        <span className="text-4xl">🌫️</span>
        <div>
          <h1 className="text-2xl font-bold text-indigo-700 leading-tight">
            Mumbai AQI Predictor
          </h1>
          <p className="text-sm text-gray-500">
            Air Quality Index Prediction for Mumbai Stations
          </p>
        </div>
      </div>
    </header>
  );
}