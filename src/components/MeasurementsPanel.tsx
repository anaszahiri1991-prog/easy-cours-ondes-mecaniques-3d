import React, { useState, useEffect, useRef } from 'react';
import { Language, SimulationModuleId, WaveParameters } from '../types/physics';

interface MeasurementsPanelProps {
  currentModule: SimulationModuleId;
  params: WaveParameters;
  lang: Language;
}

export const MeasurementsPanel: React.FC<MeasurementsPanelProps> = ({
  currentModule,
  params,
  lang,
}) => {
  // Virtual Stopwatch State
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (stopwatchRunning) {
      const startTime = performance.now() - stopwatchTime;
      timerRef.current = window.setInterval(() => {
        setStopwatchTime(performance.now() - startTime);
      }, 10);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [stopwatchRunning]);

  const resetStopwatch = () => {
    setStopwatchRunning(false);
    setStopwatchTime(0);
    setLaps([]);
  };

  const addLap = () => {
    setLaps((prev) => [...prev, stopwatchTime]);
  };

  const formatTime = (ms: number) => {
    const totalSec = ms / 1000;
    const minutes = Math.floor(totalSec / 60);
    const seconds = Math.floor(totalSec % 60);
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${hundredths
      .toString()
      .padStart(2, '0')}`;
  };

  const v = params.speed;
  const f = params.frequency;
  const lambda = (v / f).toFixed(2);
  const periodT = (1 / f).toFixed(2);
  const tau = (params.pointMPos / v).toFixed(2);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-base">📐</span>
          <h3 className="font-bold text-sm text-slate-800">
            {lang === 'ar' ? 'المقادير الفيزيائية وأدوات القياس' : 'Grandeurs physiques & Mesures'}
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          SI Units (m, s, Hz)
        </span>
      </div>

      {/* Grid of Physics Values */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {/* Celerity v */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
          <div className="text-slate-500 text-[11px]">
            {lang === 'ar' ? 'سرعة الانتشار (Célérité):' : 'Célérité v:'}
          </div>
          <div className="text-base font-extrabold font-mono text-sky-700 mt-0.5">
            {v.toFixed(2)} <span className="text-xs font-normal text-slate-500">m·s⁻¹</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">v = d / Δt</div>
        </div>

        {/* Wavelength lambda */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
          <div className="text-slate-500 text-[11px]">
            {lang === 'ar' ? 'طول الموجة (Longueur d\'onde):' : 'Longueur d\'onde λ:'}
          </div>
          <div className="text-base font-extrabold font-mono text-indigo-700 mt-0.5">
            {lambda} <span className="text-xs font-normal text-slate-500">m</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">λ = v · T = v / N</div>
        </div>

        {/* Period T */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
          <div className="text-slate-500 text-[11px]">
            {lang === 'ar' ? 'الدور الزمني (Période T):' : 'Période T:'}
          </div>
          <div className="text-base font-extrabold font-mono text-amber-700 mt-0.5">
            {periodT} <span className="text-xs font-normal text-slate-500">s</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">T = 1 / N</div>
        </div>

        {/* Delay Tau */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
          <div className="text-slate-500 text-[11px]">
            {lang === 'ar' ? 'التأخر الزمني للنقطة M:' : 'Retard temporel τ:'}
          </div>
          <div className="text-base font-extrabold font-mono text-red-600 mt-0.5">
            {tau} <span className="text-xs font-normal text-slate-500">s</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">τ = SM / v</div>
        </div>
      </div>

      {/* Lab Virtual Stopwatch */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-50 to-sky-50/40 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-lg">
            ⏱️
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500">
              {lang === 'ar' ? 'ميقاتية المختبر (Chronomètre de précision)' : 'Chronomètre virtuel'}
            </div>
            <div className="font-mono text-xl font-extrabold text-slate-900 tracking-wider">
              {formatTime(stopwatchTime)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setStopwatchRunning(!stopwatchRunning)}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-all ${
              stopwatchRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {stopwatchRunning
              ? (lang === 'ar' ? 'إيقاف' : 'Arrêt')
              : (lang === 'ar' ? 'بدء التوقيت' : 'Départ')}
          </button>

          {stopwatchRunning && (
            <button
              onClick={addLap}
              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs"
            >
              {lang === 'ar' ? 'تسجيل دورة' : 'Tour'}
            </button>
          )}

          <button
            onClick={resetStopwatch}
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200 shadow-xs"
          >
            {lang === 'ar' ? 'تصفير' : 'RàZ'}
          </button>
        </div>

        {/* Laps history if any */}
        {laps.length > 0 && (
          <div className="w-full pt-2 border-t border-slate-200/60 flex items-center gap-2 overflow-x-auto text-[11px] font-mono text-slate-600">
            <span className="font-bold text-slate-400">{lang === 'ar' ? 'التسجيلات:' : 'Tours:'}</span>
            {laps.map((lp, idx) => (
              <span key={idx} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                #{idx + 1}: {formatTime(lp)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
