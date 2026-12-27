import React from 'react';
import { Language, SimulationModuleId, WaveParameters } from '../types/physics';
import { soundEngine } from '../audio/soundEffects';

interface SimControlsProps {
  currentModule: SimulationModuleId;
  isPlaying: boolean;
  onTogglePlay: () => void;
  simSpeed: number;
  onChangeSpeed: (spd: number) => void;
  onStepForward: () => void;
  params: WaveParameters;
  onParamsChange: (newParams: Partial<WaveParameters>) => void;
  lang: Language;
  showVectors: boolean;
  onToggleVectors: () => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  showPointM: boolean;
  onTogglePointM: () => void;
}

export const SimulationControls: React.FC<SimControlsProps> = ({
  currentModule,
  isPlaying,
  onTogglePlay,
  simSpeed,
  onChangeSpeed,
  onStepForward,
  params,
  onParamsChange,
  lang,
  showVectors,
  onToggleVectors,
  showRuler,
  onToggleRuler,
  showPointM,
  onTogglePointM,
}) => {
  const supportsWaveType = currentModule === 'rope' || currentModule === 'spring';
  const supportsPointM = currentModule === 'rope';

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-4">
      {/* Playback Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {/* Play/Pause */}
          <button
            onClick={() => {
              soundEngine.playClick();
              onTogglePlay();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition-all ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-400 text-white'
                : 'bg-sky-600 hover:bg-sky-500 text-white'
            }`}
          >
            <span>{isPlaying ? '⏸️' : '▶️'}</span>
            <span>{lang === 'ar' ? (isPlaying ? 'إيقاف مؤقت' : 'تشغيل') : (isPlaying ? 'Pause' : 'Lecture')}</span>
          </button>

          {/* Step Forward */}
          <button
            onClick={() => {
              soundEngine.playClick();
              onStepForward();
            }}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200"
            title={lang === 'ar' ? 'خطوة للأمام' : 'Pas à pas (+0.05s)'}
          >
            ⏭️ {lang === 'ar' ? 'خطوة' : 'Pas'}
          </button>
        </div>

        {/* Speed Controls (0.25x, 0.5x, 1x) */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <span className="text-[11px] font-semibold text-slate-500 px-2">
            {lang === 'ar' ? 'السرعة:' : 'Vitesse:'}
          </span>
          {[0.25, 0.5, 1.0].map((spd) => (
            <button
              key={spd}
              onClick={() => onChangeSpeed(spd)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                simSpeed === spd
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>

        {/* Toggles: Vectors, Ruler, Point M */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleVectors}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              showVectors
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-white text-sky-700 border-sky-300 hover:bg-sky-50 shadow-xs'
            }`}
          >
            <span>{showVectors ? '👁️' : '↗️'}</span>
            <span>
              {showVectors
                ? 'Masquer les directions (Propagation & Déformation)'
                : 'Afficher la direction de propagation et de déformation'}
            </span>
          </button>

          <button
            onClick={onToggleRuler}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showRuler
                ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>📏</span>
            <span>Règle</span>
          </button>

          {supportsPointM && (
            <button
              onClick={onTogglePointM}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                showPointM
                  ? 'bg-red-50 text-red-700 border-red-200 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>🔴</span>
              <span>Point M</span>
            </button>
          )}
        </div>
      </div>

      {/* Physics Sliders & Mode Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Wave Mode (Pulse vs Sinusoidal) */}
        {supportsWaveType && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 block">
              {lang === 'ar' ? 'نوع التشويه / الإشارة:' : 'Type de perturbation:'}
            </label>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => onParamsChange({ waveType: 'pulse' })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  params.waveType === 'pulse'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'ar' ? 'نَبضة (إبرانلمان)' : 'Impulsion'}
              </button>
              <button
                onClick={() => onParamsChange({ waveType: 'sinusoidal' })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  params.waveType === 'sinusoidal'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'ar' ? 'جيبية دورية' : 'Sinusoïdale'}
              </button>
            </div>
          </div>
        )}

        {/* Amplitude Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">
              {lang === 'ar' ? 'وسع الموجة (Amplitude A):' : 'Amplitude A:'}
            </span>
            <span className="font-mono font-bold text-sky-700">{params.amplitude.toFixed(2)} cm</span>
          </div>
          <input
            type="range"
            min="0.4"
            max="2.5"
            step="0.1"
            value={params.amplitude}
            onChange={(e) => onParamsChange({ amplitude: parseFloat(e.target.value) })}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </div>

        {/* Frequency Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">
              {lang === 'ar' ? 'التردد (Fréquence N):' : 'Fréquence N:'}
            </span>
            <span className="font-mono font-bold text-sky-700">{params.frequency.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4.0"
            step="0.1"
            value={params.frequency}
            onChange={(e) => onParamsChange({ frequency: parseFloat(e.target.value) })}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </div>

        {/* Celerity (Speed) Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">
              {lang === 'ar' ? 'سرعة الانتشار (Célérité v):' : 'Célérité v:'}
            </span>
            <span className="font-mono font-bold text-sky-700">{params.speed.toFixed(1)} m/s</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="5.0"
            step="0.2"
            value={params.speed}
            onChange={(e) => onParamsChange({ speed: parseFloat(e.target.value) })}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </div>

        {/* Point M Position (if supported) */}
        {supportsPointM && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">
                {lang === 'ar' ? 'موضع النقطة M (المسافة SM):' : 'Position point M (SM):'}
              </span>
              <span className="font-mono font-bold text-red-600">{params.pointMPos.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="9.0"
              step="0.5"
              value={params.pointMPos}
              onChange={(e) => onParamsChange({ pointMPos: parseFloat(e.target.value) })}
              className="w-full accent-red-600 cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
};
