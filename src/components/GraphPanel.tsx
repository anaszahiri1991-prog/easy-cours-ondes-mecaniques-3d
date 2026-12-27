import React, { useEffect, useRef, useState } from 'react';
import { Language, WaveParameters } from '../types/physics';

interface GraphPanelProps {
  params: WaveParameters;
  lang: Language;
}

export const GraphPanel: React.FC<GraphPanelProps> = ({ params, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [graphMode, setGraphMode] = useState<'spatial' | 'temporal'>('spatial');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Background - soft light styling
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;

    const midY = height / 2;
    const paddingX = 40;
    const plotWidth = width - paddingX - 20;

    // Horizontal grid
    for (let y = 20; y < height; y += 25) {
      ctx.beginPath();
      ctx.moveTo(paddingX, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
    }

    // Vertical grid
    for (let x = paddingX; x < width - 20; x += (plotWidth / 10)) {
      ctx.beginPath();
      ctx.moveTo(x, 15);
      ctx.lineTo(x, height - 20);
      ctx.stroke();
    }

    // Main Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;

    // X Axis
    ctx.beginPath();
    ctx.moveTo(paddingX, midY);
    ctx.lineTo(width - 20, midY);
    ctx.stroke();

    // Y Axis
    ctx.beginPath();
    ctx.moveTo(paddingX, 15);
    ctx.lineTo(paddingX, height - 20);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#475569';
    ctx.font = '10px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('y (cm)', paddingX - 6, 25);
    ctx.fillText('+A', paddingX - 6, midY - 32);
    ctx.fillText('-A', paddingX - 6, midY + 38);

    ctx.textAlign = 'center';
    if (graphMode === 'spatial') {
      ctx.fillText('x (m)', width - 25, midY + 16);
    } else {
      ctx.fillText('t (s)', width - 25, midY + 16);
    }

    if (graphMode === 'spatial') {
      // Spatial profile y(x) at instant t1
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      const totalX = 10;
      const v = params.speed;
      const f = params.frequency;
      const ampScale = 26;
      const t1 = 3.2; // inspection instant

      let first = true;
      for (let px = 0; px <= plotWidth; px += 2) {
        const x = (px / plotWidth) * totalX;
        const arrivalTime = x / v;
        let y = 0;

        if (t1 >= arrivalTime) {
          const dt = t1 - arrivalTime;
          if (params.waveType === 'sinusoidal') {
            y = params.amplitude * Math.sin(2 * Math.PI * f * dt) * Math.exp(-params.damping * x);
          } else {
            const dist = v * t1;
            const diff = x - dist;
            if (Math.abs(diff) < 1.2) {
              y = params.amplitude * Math.exp(-Math.pow(diff / 0.5, 2));
            }
          }
        }

        const canvasX = paddingX + px;
        const canvasY = midY - y * ampScale;

        if (first) {
          ctx.moveTo(canvasX, canvasY);
          first = false;
        } else {
          ctx.lineTo(canvasX, canvasY);
        }
      }
      ctx.stroke();

      // Mark the 4 points M1, M2, M3, M4 on the spatial graph
      const points = [
        { label: 'M₁', x: 2.0, color: '#059669' },
        { label: 'M₂', x: 4.0, color: '#d97706' },
        { label: 'M₃', x: 6.0, color: '#dc2626' },
        { label: 'M₄', x: 8.0, color: '#7c3aed' },
      ];

      points.forEach((pt) => {
        const mCanvasX = paddingX + (pt.x / totalX) * plotWidth;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(mCanvasX, midY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText(pt.label, mCanvasX, midY + 14);
      });

    } else {
      // Temporal profiles: yS(t), yM1(t), yM2(t), yM3(t) demonstrating that every point reproduces the exact same motion!
      const totalT = 6.0;
      const v = params.speed;
      const f = params.frequency;
      const ampScale = 25;

      const curves = [
        { label: 'S (Source)', tau: 0, color: '#0284c7' },
        { label: 'M₁ (2m)', tau: 2.0 / v, color: '#059669' },
        { label: 'M₂ (4m)', tau: 4.0 / v, color: '#d97706' },
        { label: 'M₃ (6m)', tau: 6.0 / v, color: '#dc2626' },
      ];

      curves.forEach((curve) => {
        ctx.strokeStyle = curve.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();

        let first = true;
        for (let pt = 0; pt <= plotWidth; pt += 2) {
          const t = (pt / plotWidth) * totalT;
          let y = 0;

          if (t >= curve.tau) {
            const dt = t - curve.tau;
            if (params.waveType === 'sinusoidal') {
              y = params.amplitude * Math.sin(2 * Math.PI * f * dt);
            } else {
              const diff = dt - 0.5;
              if (Math.abs(diff) < 0.6) {
                y = params.amplitude * Math.exp(-Math.pow(diff / 0.25, 2));
              }
            }
          }

          const canvasX = paddingX + pt;
          const canvasY = midY - y * ampScale;

          if (first) {
            ctx.moveTo(canvasX, canvasY);
            first = false;
          } else {
            ctx.lineTo(canvasX, canvasY);
          }
        }
        ctx.stroke();

        // Mark tau line for each
        if (curve.tau > 0 && curve.tau < totalT) {
          const tauCanvasX = paddingX + (curve.tau / totalT) * plotWidth;
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = curve.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tauCanvasX, midY - 20);
          ctx.lineTo(tauCanvasX, midY + 20);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });
    }
  }, [params, graphMode, lang]);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-3">
      {/* Title & Mode Switcher */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">📈</span>
          <h3 className="font-bold text-xs text-slate-800">
            Représentation graphique de l'onde
          </h3>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setGraphMode('spatial')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              graphMode === 'spatial'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Profil spatial y(x)
          </button>
          <button
            onClick={() => setGraphMode('temporal')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              graphMode === 'temporal'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mouvements temporels y(t)
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="w-full h-32 rounded-xl overflow-hidden border border-slate-200/70 bg-slate-50">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Graph Math Info & Legend */}
      <div className="text-[11px] text-slate-600 font-mono flex flex-wrap items-center justify-between gap-2">
        {graphMode === 'spatial' ? (
          <span>
            Aspect de la corde à date t : Répartition spatiale des points M₁, M₂, M₃, M₄
          </span>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sky-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-sky-600"></span> Source S
            </span>
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span> M₁ (τ₁={(2.0 / params.speed).toFixed(2)}s)
            </span>
            <span className="flex items-center gap-1 text-amber-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-600"></span> M₂ (τ₂={(4.0 / params.speed).toFixed(2)}s)
            </span>
            <span className="flex items-center gap-1 text-red-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-red-600"></span> M₃ (τ₃={(6.0 / params.speed).toFixed(2)}s)
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
