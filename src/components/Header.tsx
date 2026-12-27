import React from 'react';
import { Language, SimulationModuleId, SimulationModuleMeta } from '../types/physics';
import { soundEngine } from '../audio/soundEffects';

interface HeaderProps {
  currentModule: SimulationModuleId;
  onSelectModule: (id: SimulationModuleId) => void;
  lang: Language;
  onToggleLang: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenQuiz: () => void;
  onOpenTheory: () => void;
}

export const MODULES_METADATA: SimulationModuleMeta[] = [
  {
    id: 'rope',
    titleAr: 'الحبل (موجة مستعرضة)',
    titleFr: 'Corde (Onde transversale)',
    categoryAr: 'نشاط 1 & 3',
    categoryFr: 'Activité 1 & 3',
    typeAr: 'مستعرضة',
    typeFr: 'Transversale',
    icon: '〰️',
    descriptionAr: 'تشويه عمودي على اتجاه الانتشار (D ⟂ v)',
    descriptionFr: 'Direction de déformation perpendiculaire à la propagation',
  },
  {
    id: 'spring',
    titleAr: 'الزنبرك (موجة طولية)',
    titleFr: 'Ressort (Onde longitudinale)',
    categoryAr: 'نشاط 1 & 3',
    categoryFr: 'Activité 1 & 3',
    typeAr: 'طولية',
    typeFr: 'Longitudinale',
    icon: '🌀',
    descriptionAr: 'انضغاط وتمدد في نفس اتجاه الانتشار (D ∥ v)',
    descriptionFr: 'Direction de déformation parallèle à la propagation',
  },
  {
    id: 'water',
    titleAr: 'سطح الماء (موجة ثنائية البعد)',
    titleFr: 'Surface de l\'eau (Onde 2D)',
    categoryAr: 'نشاط 1',
    categoryFr: 'Activité 1',
    typeAr: 'سطحية ثنائية البعد',
    typeFr: 'Bidimensionnelle',
    icon: '💧',
    descriptionAr: 'سقوط حصاة وموجات دائرية متحدة المركز',
    descriptionFr: 'Chute d\'un caillou et rides circulaires concentriques',
  },
  {
    id: 'bell_jar',
    titleAr: 'الناقوس المفرغ (الصوت في الفراغ)',
    titleFr: 'Cloche à vide (Son dans le vide)',
    categoryAr: 'نشاط 2 - تجربة 1',
    categoryFr: 'Chapitre II - Exp 1',
    typeAr: 'خاصية فيزيائية',
    typeFr: 'Propriété physique',
    icon: '🔔',
    descriptionAr: 'انعدام الصوت عند تفريغ الهواء: ضرورة الوسط المادي',
    descriptionFr: 'Disparition du son dans le vide : milieu matériel requis',
  },
  {
    id: 'speaker_candle',
    titleAr: 'مكبر الصوت والشموع',
    titleFr: 'Haut-parleur & Flammes',
    categoryAr: 'نشاط 2 - تجربة 2',
    categoryFr: 'Chapitre II - Exp 2',
    typeAr: 'طولية',
    typeFr: 'Longitudinale',
    icon: '🕯️',
    descriptionAr: 'اهتزاز ألسنة اللهب أفقياً يثبت أن الصوت موجة طولية',
    descriptionFr: 'L\'oscillation horizontale des flammes prouve que le son est longitudinal',
  },
  {
    id: 'superposition',
    titleAr: 'تراكب موجتين ميكانيكيتين',
    titleFr: 'Superposition de 2 ondes',
    categoryAr: 'نشاط 2',
    categoryFr: 'Activité 2',
    typeAr: 'خاصية فيزيائية',
    typeFr: 'Propriété physique',
    icon: '💥',
    descriptionAr: 'تراكب وسعي الموجتين واستمرار انتشارهما دون أي تشوه',
    descriptionFr: 'Addition des amplitudes et croisement sans perturbation de forme',
  },
];

export const Header: React.FC<HeaderProps> = ({
  currentModule,
  onSelectModule,
  lang,
  onToggleLang,
  isMuted,
  onToggleMute,
  onOpenQuiz,
  onOpenTheory,
}) => {
  return (
    <header className="w-full bg-white border-b border-slate-200/90 shadow-sm sticky top-0 z-30">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Logo and Titles */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white text-xl shadow-md shadow-sky-600/20">
            🌊
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                {lang === 'ar'
                  ? 'محاكي الموجات الميكانيكية المتوالية 3D'
                  : 'Laboratoire 3D : Ondes Mécaniques Progressives'}
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-100">
                {lang === 'ar' ? 'ثلاثي الأبعاد' : 'Simulation 3D'}
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              {lang === 'ar'
                ? 'أنشطة وتجارب الفيزياء: الحبل، الزنبرك، سطح الماء، الصوت، والناقوس المفرغ'
                : 'Activités expérimentales du cours : Corde, Ressort, Cuve à ondes, Son et Cloche à vide'}
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Theory Textbook Summary Button */}
          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenTheory();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200/60 transition-colors"
          >
            <span>📖</span>
            <span className="hidden md:inline">{lang === 'ar' ? 'ملخص الدرس' : 'Cours & Définitions'}</span>
          </button>

          {/* Interactive Quiz Button */}
          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition-colors"
          >
            <span>📝</span>
            <span>{lang === 'ar' ? 'اختبر معلوماتك' : 'Quiz & Exercices'}</span>
          </button>

          {/* Mute Audio Button */}
          <button
            onClick={onToggleMute}
            title={isMuted ? 'تفعيل الصوت' : 'كتم الصوت'}
            className={`p-2 rounded-xl text-xs font-semibold border transition-colors ${
              isMuted
                ? 'bg-slate-100 text-slate-400 border-slate-200'
                : 'bg-sky-50 text-sky-700 border-sky-200 shadow-sm'
            }`}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          {/* Language Switcher */}
          <button
            onClick={onToggleLang}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-all"
          >
            <span className="text-sm">🌐</span>
            <span>{lang === 'ar' ? 'Français' : 'العربية'}</span>
          </button>
        </div>
      </div>

      {/* Module Selector Navigation Strip */}
      <div className="border-t border-slate-100 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center gap-1.5 overflow-x-auto py-1.5 no-scrollbar">
          {MODULES_METADATA.map((mod) => {
            const isActive = currentModule === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectModule(mod.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-white text-sky-700 shadow-sm border border-slate-200 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span className="text-sm">{mod.icon}</span>
                <span>{lang === 'ar' ? mod.titleAr : mod.titleFr}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
