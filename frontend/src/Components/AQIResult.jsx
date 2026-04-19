import { useEffect, useRef } from "react";

const AQI_BANDS = [
  { max: 50,  label: "Good",         color: "#00C853" },
  { max: 100, label: "Satisfactory", color: "#64DD17" },
  { max: 200, label: "Moderate",     color: "#FFD600" },
  { max: 300, label: "Poor",         color: "#FF6D00" },
  { max: 400, label: "Very Poor",    color: "#DD2C00" },
  { max: 500, label: "Severe",       color: "#6200EA" },
];

function AQIGauge({ aqi }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height - 10;
    const r = cx - 20;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw colored arcs for each band
    const total = 500;
    let startAngle = Math.PI;
    AQI_BANDS.forEach((band, i) => {
      const prev = i === 0 ? 0 : AQI_BANDS[i - 1].max;
      const fraction = (band.max - prev) / total;
      const endAngle = startAngle + fraction * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = band.color;
      ctx.fill();
      startAngle = endAngle;
    });

    // White inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.6, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();

    // Needle
    const clamped = Math.min(Math.max(aqi, 0), 500);
    const needleAngle = Math.PI + (clamped / 500) * Math.PI;
    const nx = cx + r * 0.55 * Math.cos(needleAngle);
    const ny = cy + r * 0.55 * Math.sin(needleAngle);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, 2 * Math.PI);
    ctx.fillStyle = "#1a1a2e";
    ctx.fill();
  }, [aqi]);

  return <canvas ref={canvasRef} width={260} height={140} className="mx-auto" />;
}

export default function AQIResult({ result }) {
  const { aqi, category, color, advice } = result;

  return (
    <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 md:p-8 space-y-6 animate-fade-in">
      <h2 className="text-xl font-semibold text-gray-700 text-center">Prediction Result</h2>

      {/* Gauge */}
      <AQIGauge aqi={aqi} />

      {/* AQI number + badge */}
      <div className="text-center space-y-2">
        <p className="text-6xl font-bold" style={{ color }}>{aqi}</p>
        <span
          className="inline-block px-4 py-1 rounded-full text-white text-sm font-semibold"
          style={{ backgroundColor: color }}
        >
          {category}
        </span>
      </div>

      {/* AQI scale legend */}
      <div className="flex rounded-xl overflow-hidden h-4">
        {AQI_BANDS.map(b => (
          <div
            key={b.label}
            className="flex-1 relative group"
            style={{ backgroundColor: b.color }}
          >
            <span className="hidden group-hover:block absolute bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
              {b.label} (≤{b.max})
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-400 -mt-3 px-1">
        <span>0</span><span>50</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span>
      </div>

      {/* Health advice */}
      <div
        className="rounded-xl px-5 py-4 text-sm font-medium"
        style={{ backgroundColor: color + "20", borderLeft: `4px solid ${color}` }}
      >
        <p className="text-gray-700">💡 {advice}</p>
      </div>
    </div>
  );
}