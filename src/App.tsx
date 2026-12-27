import React, { useState } from 'react';
import {
  Language,
  SimulationModuleId,
  WaveParameters,
} from './types/physics';
import { Header, MODULES_METADATA } from './components/Header';
import { SimulationControls } from './components/SimulationControls';
import { MeasurementsPanel } from './components/MeasurementsPanel';
import { GraphPanel } from './components/GraphPanel';
import { TheoryModal } from './components/TheoryModal';
import { QuizModal } from './components/QuizModal';
import { RopeSimulation } from './components/simulations/RopeSimulation';
import { SpringSimulation } from './components/simulations/SpringSimulation';
import { WaterSimulation } from './components/simulations/WaterSimulation';
import { BellJarSimulation } from './components/simulations/BellJarSimulation';
import { CandleSpeakerSimulation } from './components/simulations/CandleSpeakerSimulation';
import { SuperpositionSimulation } from './components/simulations/SuperpositionSimulation';
import { soundEngine } from './audio/soundEffects';

export default function App() {
  const [currentModule, setCurrentModule] = useState<SimulationModuleId>('rope');
  const [lang, setLang] = useState<Language>('fr');
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1.0);

  // View Options (hidden by default until toggled by button as requested)
  const [showVectors, setShowVectors] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [showPointM, setShowPointM] = useState(true);

  // Modals
  const [isTheoryOpen, setIsTheoryOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  // Physics Wave Parameters
  const [params, setParams] = useState<WaveParameters>({
    amplitude: 1.2,
    frequency: 1.5,
    wavelength: 2.0,
    tension: 10,
    speed: 3.0,
    damping: 0.04,
    pointMPos: 4.5,
    waveType: 'pulse',
    pulseWidth: 1.2,
  });

  const handleParamsChange = (newParams: Partial<WaveParameters>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  const handleToggleLang = () => {
    const nextLang: Language = lang === 'ar' ? 'fr' : 'ar';
    setLang(nextLang);
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleStepForward = () => {
    // Brief frame nudge handled in simulations
  };

  const activeMeta = MODULES_METADATA.find((m) => m.id === currentModule)!;

  return (
    <div className={`min-h-screen bg-slate-100/90 text-slate-800 flex flex-col font-sans ${lang === 'ar' ? 'font-cairo' : ''}`}>
      {/* Top Navigation Bar */}
      <Header
        currentModule={currentModule}
        onSelectModule={(id) => setCurrentModule(id)}
        lang={lang}
        onToggleLang={handleToggleLang}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenTheory={() => setIsTheoryOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 flex flex-col gap-4">
        {/* Module Header Title & Textbook Reference */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl p-2 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs">
              {activeMeta.icon}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100">
                  {lang === 'ar' ? activeMeta.categoryAr : activeMeta.categoryFr}
                </span>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                  {lang === 'ar' ? activeMeta.typeAr : activeMeta.typeFr}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                {lang === 'ar' ? activeMeta.titleAr : activeMeta.titleFr}
              </h2>
            </div>
          </div>

          <div className="text-xs text-slate-600 max-w-md leading-relaxed sm:text-end">
            {lang === 'ar' ? activeMeta.descriptionAr : activeMeta.descriptionFr}
          </div>
        </div>

        {/* 3D Simulation Viewport (Large Full Canvas) */}
        <div className="w-full h-[520px] sm:h-[580px] rounded-3xl overflow-hidden shadow-sm relative border border-slate-200/80 bg-white">
          {currentModule === 'rope' && (
            <RopeSimulation
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              params={params}
              onParamsChange={handleParamsChange}
              lang={lang}
              showVectors={showVectors}
              showRuler={showRuler}
              showPointM={showPointM}
            />
          )}

          {currentModule === 'spring' && (
            <SpringSimulation
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              params={params}
              onParamsChange={handleParamsChange}
              lang={lang}
              showVectors={showVectors}
              showRuler={showRuler}
            />
          )}

          {currentModule === 'water' && (
            <WaterSimulation
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              params={params}
              onParamsChange={handleParamsChange}
              lang={lang}
              showVectors={showVectors}
              showRuler={showRuler}
            />
          )}

          {currentModule === 'bell_jar' && (
            <BellJarSimulation
              isPlaying={isPlaying}
              lang={lang}
            />
          )}

          {currentModule === 'speaker_candle' && (
            <CandleSpeakerSimulation
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              lang={lang}
              showVectors={showVectors}
            />
          )}

          {currentModule === 'superposition' && (
            <SuperpositionSimulation
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              lang={lang}
              showVectors={showVectors}
            />
          )}
        </div>

        {/* Interactive Control Deck */}
        <SimulationControls
          currentModule={currentModule}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          simSpeed={simSpeed}
          onChangeSpeed={(spd) => setSimSpeed(spd)}
          onStepForward={handleStepForward}
          params={params}
          onParamsChange={handleParamsChange}
          lang={lang}
          showVectors={showVectors}
          onToggleVectors={() => setShowVectors(!showVectors)}
          showRuler={showRuler}
          onToggleRuler={() => setShowRuler(!showRuler)}
          showPointM={showPointM}
          onTogglePointM={() => setShowPointM(!showPointM)}
        />

        {/* Measurements & Graph Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <MeasurementsPanel
            currentModule={currentModule}
            params={params}
            lang={lang}
          />
          <GraphPanel
            params={params}
            lang={lang}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-200 mt-6 py-4 text-center text-xs text-slate-500">
        <p>
          {lang === 'ar'
            ? 'مختبر الفيزياء التفاعلي ثلاثي الأبعاد · مستوحى من المقرر الدراسي للثانوي والباكالوريا (الموجات الميكانيكية)'
            : 'Laboratoire de Physique 3D · Conforme au programme officiel des lycées & Baccalauréat (Ondes mécaniques)'}
        </p>
      </footer>

      {/* Modals */}
      <TheoryModal
        isOpen={isTheoryOpen}
        onClose={() => setIsTheoryOpen(false)}
        lang={lang}
      />

      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        lang={lang}
      />
    </div>
  );
}
