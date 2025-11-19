"use client";

import { useRef, useState, useEffect } from "react";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawing = useRef(false);

  const [prediction, setPrediction] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Setup canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 300;
    canvas.height = 300;

    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.strokeStyle = "white";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctxRef.current = ctx;
    }
  }, []);

  const handleMouseDown = () => (drawing.current = true);

  const handleMouseUp = () => (drawing.current = false);

  const handleMouseMove = (e: any) => {
    if (!drawing.current) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    setPrediction(null);
  };

  const handlePredict = async () => {
    setLoading(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const image = canvas.toDataURL("image/png");

    const res = await fetch("/api/predict", {
      method: "POST",
      body: JSON.stringify({ image }),
      headers: { "Content-Type": "application/json" },
    });

    const data = await res.json();
    setPrediction(data.prediction);
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center p-10 bg-black min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-4">AI Digit Recognizer</h1>

      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        style={{
          border: "2px solid #555",
          borderRadius: "8px",
          cursor: "crosshair",
        }}
      ></canvas>

      <div className="mt-5 flex gap-4">
        <button
          onClick={handlePredict}
          className="px-6 py-3 bg-blue-600 rounded-lg"
        >
          {loading ? "Predicting..." : "Predict"}
        </button>

        <button
          onClick={clearCanvas}
          className="px-6 py-3 bg-red-600 rounded-lg"
        >
          Clear
        </button>
      </div>

      {prediction !== null && (
        <h2 className="text-4xl mt-6 text-yellow-400">
          Prediction: {prediction}
        </h2>
      )}
    </div>
  );
}
