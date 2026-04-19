import { useState } from "react";
import Header from "./Components/Header";
import PredictForm from "./Components/PredictForm";
import AQIResult from "./Components/AQIResult";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <PredictForm setResult={setResult} setLoading={setLoading} loading={loading} />
        {result && <AQIResult result={result} />}
      </main>
    </div>
  );
}