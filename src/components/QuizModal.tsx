import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Language } from '../types/physics';
import { soundEngine } from '../audio/soundEffects';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

interface Question {
  id: number;
  questionAr: string;
  questionFr: string;
  optionsAr: string[];
  optionsFr: string[];
  correctIndex: number;
  explanationAr: string;
  explanationFr: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    questionAr: 'في تجربة الناقوس المفرغ (النشاط II)، ماذا نستنتج من اختفاء الصوت عند تفريغ الهواء؟',
    questionFr: 'Dans l\'expérience de la cloche à vide (Expérience 1), que conclut-on de la disparition du son ?',
    optionsAr: [
      'الصوت موجة كهرومغناطيسية تنتشر في الفراغ',
      'الصوت موجة ميكانيكية تحتاج لوسط مادي مرن ولا تنتشر في الفراغ',
      'المضخة أتلفت المنبه فقط',
      'سرعة الصوت تصبح لا نهائية في الفراغ',
    ],
    optionsFr: [
      'Le son est une onde électromagnétique se propageant dans le vide',
      'Le son est une onde mécanique nécessitant un milieu matériel, incapable de se propager dans le vide',
      'La pompe a simplement endommagé le réveil',
      'La célérité du son devient infinie dans le vide',
    ],
    correctIndex: 1,
    explanationAr: 'الصوت موجة ميكانيكية تستلزم وجود جزيئات مادية تنقل التضاغط والتخلخل، لذلك ينعدم تماماً في الفراغ.',
    explanationFr: 'Le son nécessite des molécules matérielles pour transmettre les compressions et dilatations. Dans le vide, il n\'y a pas de support.',
  },
  {
    id: 2,
    questionAr: 'عند وضع مكبر الصوت أمام لهب الشموع (النشاط II)، هل الموجة الصوتية مستعرضة أم طولية؟ ولماذا؟',
    questionFr: 'Devant les flammes de bougies (Expérience 2), l\'onde sonore est-elle transversale ou longitudinale ?',
    optionsAr: [
      'مستعرضة، لأن لهب الشمعة يتحرك عمودياً',
      'طولية، لأن لهب الشمعة يهتز أفقياً في نفس اتجاه انتشار الصوت (D ∥ v)',
      'ليست موجة ميكانيكية أصلاً',
      'دائرية كروية لا اتجاه لها',
    ],
    optionsFr: [
      'Transversale, car la flamme se déplace verticalement',
      'Longitudinale, car la flamme oscille horizontalement dans la direction de propagation (D ∥ v)',
      'Ce n\'est pas une onde mécanique',
      'Circulaire sans direction définie',
    ],
    correctIndex: 1,
    explanationAr: 'اهتزاز اللهب أفقياً يوازي تماماً خط انتشار الصوت، مما يثبت تجريبياً أن الموجة الصوتية طولية.',
    explanationFr: 'L\'oscillation horizontale des flammes est parallèle à la direction de propagation, prouvant que l\'onde sonore est longitudinale.',
  },
  {
    id: 3,
    questionAr: 'حسب النشاط 3 (الصورة 4)، ما طبيعة الموجة المنتشرة على طول حبل مشدود؟',
    questionFr: 'Selon l\'activité 3 (Document 4), quelle est la nature de l\'onde le long d\'une corde ?',
    optionsAr: [
      'موجة مستعرضة لأن اتجاه التشويه عمودي على اتجاه الانتشار (D ⟂ v)',
      'موجة طولية لأن اتجاه التشويه يوازي اتجاه الانتشار',
      'موجة كهرومغناطيسية ضوئية',
      'موجة ثلاثية الأبعاد',
    ],
    optionsFr: [
      'Onde transversale car la direction de perturbation est perpendiculaire à la propagation (D ⟂ v)',
      'Onde longitudinale car la déformation est parallèle à la propagation',
      'Onde électromagnétique lumineuse',
      'Onde tridimensionnelle',
    ],
    correctIndex: 0,
    explanationAr: 'تتحرك نقاط الحبل صعوداً ونزولاً (رأسياً) بينما تتقدم الموجة أفقياً، فهما متعامدان (مستعرضة).',
    explanationFr: 'Les points de la corde oscillent verticalement alors que l\'onde avance horizontalement : perturbation ⟂ propagation.',
  },
  {
    id: 4,
    questionAr: 'ماذا يحدث عند تقاطع موجتين ميكانيكيتين على نفس الحبل (النشاط 2 - الصورة 3)؟',
    questionFr: 'Que se passe-t-il lors du croisement de deux ondes mécaniques (Document 3) ?',
    optionsAr: [
      'تتصادمان وتتلاشيان تماماً إلى الأبد',
      'تتراكبان لحظياً (تُجمع وسعهما) ثم تواصل كل منهما سيرها دون أي تشوه في شكلها أو سرعتها',
      'تنعكس كل موجة عائدة من حيث أتت',
      'تتحول طاقتهما إلى حرارة فقط وتتوقفان',
    ],
    optionsFr: [
      'Elles entrent en collision et disparaissent à tout jamais',
      'Elles se superposent (amplitudes s\'ajoutent) puis continuent sans se perturber (gardent forme et célérité)',
      'Chaque onde rebrousse chemin en se réfléchissant',
      'Leur énergie est dissipée en chaleur et le mouvement s\'arrête',
    ],
    correctIndex: 1,
    explanationAr: 'مبدأ التراكب: عند التقاء موجتين تُجمع إزاحتهما، وبعد التقاطع تواصل كل موجة مسارها محتفظة بنفس هيئتها وسرعتها.',
    explanationFr: 'Principe de superposition : après leur rencontre, elles conservent exactement leur forme et leur célérité initiales.',
  },
  {
    id: 5,
    questionAr: 'إذا كانت سرعة انتشار موجة على حبل v = 2 m/s، والمسافة بين المنبع والنقطة M هي SM = 4 m، فما هو التأخر الزمني τ؟',
    questionFr: 'Si la célérité de l\'onde est v = 2 m/s et la distance SM = 4 m, quel est le retard temporel τ ?',
    optionsAr: [
      'τ = 0.5 s',
      'τ = 2.0 s (حيث τ = SM / v)',
      'τ = 8.0 s',
      'τ = 1.0 s',
    ],
    optionsFr: [
      'τ = 0,5 s',
      'τ = 2,0 s (car τ = SM / v)',
      'τ = 8,0 s',
      'τ = 1,0 s',
    ],
    correctIndex: 1,
    explanationAr: 'التأخر الزمني يُحسب بالعلاقة τ = SM / v = 4 / 2 = 2.0 s.',
    explanationFr: 'Le retard temporel vaut τ = SM / v = 4 / 2 = 2,0 secondes.',
  },
];

export const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose, lang }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(
    new Array(QUESTIONS.length).fill(null)
  );
  const [showResults, setShowResults] = useState(false);

  if (!isOpen) return null;

  const currentQ = QUESTIONS[currentQIndex];
  const userChoice = selectedAnswers[currentQIndex];
  const hasAnsweredCurrent = userChoice !== null;

  const handleSelect = (idx: number) => {
    if (hasAnsweredCurrent) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQIndex] = idx;
    setSelectedAnswers(newAnswers);

    if (idx === currentQ.correctIndex) {
      soundEngine.playWaterDrip();
    } else {
      soundEngine.playClick();
    }
  };

  const handleNext = () => {
    if (currentQIndex < QUESTIONS.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      setShowResults(true);
      const finalScore = selectedAnswers.reduce<number>((acc, ans, i) => {
        return ans === QUESTIONS[i].correctIndex ? acc + 1 : acc;
      }, 0);
      if (finalScore >= 4) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  const score = selectedAnswers.reduce<number>((acc, ans, i) => {
    return ans === QUESTIONS[i].correctIndex ? acc + 1 : acc;
  }, 0);

  const restartQuiz = () => {
    setSelectedAnswers(new Array(QUESTIONS.length).fill(null));
    setCurrentQIndex(0);
    setShowResults(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">📝</span>
            <div>
              <h2 className="font-extrabold text-base text-slate-900">
                {lang === 'ar' ? 'اختبار تفاعلي على وثائق الدرس' : 'Quiz interactif sur les documents du cours'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'ar' ? 'أسئلة مأخوذة مباشرة من أنشطة الكتاب المدرسي' : 'Questions directes issues des activités'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold flex items-center justify-center text-sm transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {!showResults ? (
            <div className="space-y-4">
              {/* Question Progress Tracker */}
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>
                  {lang === 'ar'
                    ? `السؤال ${currentQIndex + 1} من ${QUESTIONS.length}`
                    : `Question ${currentQIndex + 1} sur ${QUESTIONS.length}`}
                </span>
                <span className="font-mono text-sky-700">
                  {Math.round(((currentQIndex + 1) / QUESTIONS.length) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-300 rounded-full"
                  style={{ width: `${((currentQIndex + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 font-bold text-sm text-slate-800 leading-relaxed">
                {lang === 'ar' ? currentQ.questionAr : currentQ.questionFr}
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {(lang === 'ar' ? currentQ.optionsAr : currentQ.optionsFr).map((opt, idx) => {
                  let btnStyle = 'bg-white border-slate-200 hover:border-slate-300 text-slate-700';

                  if (hasAnsweredCurrent) {
                    if (idx === currentQ.correctIndex) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold shadow-xs';
                    } else if (idx === userChoice) {
                      btnStyle = 'bg-red-50 border-red-500 text-red-900 font-bold';
                    } else {
                      btnStyle = 'bg-white border-slate-100 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={hasAnsweredCurrent}
                      onClick={() => handleSelect(idx)}
                      className={`w-full text-start p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[11px] text-slate-600 shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {hasAnsweredCurrent && idx === currentQ.correctIndex && (
                        <span className="text-emerald-600 text-base">✓</span>
                      )}
                      {hasAnsweredCurrent && idx === userChoice && idx !== currentQ.correctIndex && (
                        <span className="text-red-600 text-base">✗</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation after answering */}
              {hasAnsweredCurrent && (
                <div
                  className={`p-3.5 rounded-xl text-xs leading-relaxed animate-fade-in ${
                    userChoice === currentQ.correctIndex
                      ? 'bg-emerald-50/80 text-emerald-900 border border-emerald-200'
                      : 'bg-amber-50/80 text-amber-900 border border-amber-200'
                  }`}
                >
                  <div className="font-bold mb-1">
                    {userChoice === currentQ.correctIndex
                      ? (lang === 'ar' ? '🎉 إجابة صحيحة وممتازة!' : '🎉 Excellente réponse !')
                      : (lang === 'ar' ? '⚠️ توضيح علمي:' : '⚠️ Explication pédagogique :')}
                  </div>
                  <div>{lang === 'ar' ? currentQ.explanationAr : currentQ.explanationFr}</div>
                </div>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="text-center py-6 space-y-4">
              <div className="text-5xl">{score >= 4 ? '🏆' : '📖'}</div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {lang === 'ar' ? 'اكتمل الاختبار!' : 'Quiz terminé !'}
              </h3>
              <p className="text-xs text-slate-600">
                {lang === 'ar'
                  ? `أحرزت ${score} من أصل ${QUESTIONS.length} إجابات صحيحة`
                  : `Vous avez obtenu ${score} sur ${QUESTIONS.length} réponses correctes`}
              </p>

              <div className="inline-block px-5 py-2 rounded-2xl bg-slate-100 text-slate-900 font-mono font-extrabold text-xl">
                {Math.round((score / QUESTIONS.length) * 100)}%
              </div>

              <div className="pt-4 flex items-center justify-center gap-3">
                <button
                  onClick={restartQuiz}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  {lang === 'ar' ? 'إعادة الاختبار' : 'Recommencer le quiz'}
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all"
                >
                  {lang === 'ar' ? 'العودة للمختبر 3D' : 'Retour au labo 3D'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!showResults && (
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {hasAnsweredCurrent ? (lang === 'ar' ? 'اضغط للمتابعة' : 'Cliquez pour continuer') : ''}
            </span>
            <button
              disabled={!hasAnsweredCurrent}
              onClick={handleNext}
              className={`px-5 py-2 rounded-xl font-bold text-xs transition-all ${
                hasAnsweredCurrent
                  ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {currentQIndex === QUESTIONS.length - 1
                ? (lang === 'ar' ? 'عرض النتيجة' : 'Voir les résultats')
                : (lang === 'ar' ? 'السؤال التالي ➔' : 'Question suivante ➔')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
