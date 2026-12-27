import React from 'react';
import { Language } from '../types/physics';

interface TheoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const TheoryModal: React.FC<TheoryModalProps> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">📚</span>
            <div>
              <h2 className="font-extrabold text-base text-slate-900">
                {lang === 'ar'
                  ? 'ملخص درس: الموجات الميكانيكية المتوالية'
                  : 'Fiche de cours : Ondes mécaniques progressives'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'ar' ? 'وفق منهاج الفيزياء - الأنشطة والتجارب' : 'Activités & Définitions officielles'}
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Card 1: Definition */}
          <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100 space-y-2">
            <h3 className="font-bold text-sky-900 flex items-center gap-2">
              <span>①</span>
              <span>{lang === 'ar' ? 'تعريف الموجة الميكانيكية المتوالية' : 'Définition d\'une onde mécanique progressive'}</span>
            </h3>
            <p className="text-xs text-slate-600">
              {lang === 'ar' ? (
                <>
                  الموجة الميكانيكية هي ظاهرة <strong>انتشار تشويه</strong> في وسط مادي مرن (صلب، سائل، أو غازي)، مصحوبة بـ <strong>انتقال للطاقة</strong> دون انتقال للمادة.
                </>
              ) : (
                <>
                  Une onde mécanique est le phénomène de <strong>propagation d'une perturbation</strong> dans un milieu matériel élastique, avec <strong>transport d'énergie</strong> sans transport de matière.
                </>
              )}
            </p>
          </div>

          {/* Card 2: Types (Transverse vs Longitudinal) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="font-bold text-amber-900 flex items-center gap-2 text-xs">
                <span>〰️</span>
                <span>{lang === 'ar' ? 'موجة مستعرضة (Onde transversale)' : 'Onde transversale'}</span>
              </div>
              <p className="text-xs text-slate-600">
                {lang === 'ar' ? (
                  <>
                    تكون الموجة <strong>مستعرضة</strong> إذا كان اتجاه التشويه <u>متعامداً</u> مع اتجاه الانتشار (D ⟂ v).
                    <br />
                    <em>أمثلة:</em> الموجة على طول حبل، موجات سطح الماء.
                  </>
                ) : (
                  <>
                    L'onde est dite <strong>transversale</strong> si la direction de perturbation est <u>perpendiculaire</u> à celle de propagation (D ⟂ v).
                    <br />
                    <em>Exemples :</em> Onde le long d'une corde, onde à la surface de l'eau.
                  </>
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
              <div className="font-bold text-rose-900 flex items-center gap-2 text-xs">
                <span>🌀</span>
                <span>{lang === 'ar' ? 'موجة طولية (Onde longitudinale)' : 'Onde longitudinale'}</span>
              </div>
              <p className="text-xs text-slate-600">
                {lang === 'ar' ? (
                  <>
                    تكون الموجة <strong>طولية</strong> إذا كان اتجاه التشويه <u>موازياً</u> لاتجاه الانتشار (D ∥ v).
                    <br />
                    <em>أمثلة:</em> موجة طولية في نابض / زنبرك، الموجات الصوتية في الهواء.
                  </>
                ) : (
                  <>
                    L'onde est dite <strong>longitudinale</strong> si la direction de perturbation et la direction de propagation sont <u>parallèles</u> entre elles (D ∥ v).
                    <br />
                    <em>Exemples :</em> Onde le long d'un ressort, ondes sonores.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Card 3: Sound Waves & Bell Jar */}
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
            <h3 className="font-bold text-indigo-900 flex items-center gap-2">
              <span>②</span>
              <span>{lang === 'ar' ? 'الموجات الصوتية والناقوس المفرغ' : 'Ondes sonores & Expérience sous cloche'}</span>
            </h3>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              <li>
                <strong>{lang === 'ar' ? 'ضرورة الوسط المادي:' : 'Milieu matériel indispensable :'}</strong>{' '}
                {lang === 'ar'
                  ? 'عند تفريغ الهواء من الناقوس، يختفي الصوت تماماً، مما يثبت أن الصوت لا ينتشر في الفراغ.'
                  : 'Lorsqu\'on crée le vide sous la cloche, le son disparaît, prouvant qu\'il ne se propage pas dans le vide.'}
              </li>
              <li>
                <strong>{lang === 'ar' ? 'طبيعة الصوت:' : 'Nature du son :'}</strong>{' '}
                {lang === 'ar'
                  ? 'الصوت موجة ميكانيكية طولية ثلاثية الأبعاد تنتج عن تتابع انضغاط وتمدد طبقات الهواء، وتجربة اهتزاز لهب الشموع أفقياً تؤكد ذلك.'
                  : 'Le son est une onde longitudinale de compression-dilatation (confirmé par l\'oscillation horizontale des flammes).'}
              </li>
            </ul>
          </div>

          {/* Card 4: Superposition */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
            <h3 className="font-bold text-emerald-900 flex items-center gap-2">
              <span>③</span>
              <span>{lang === 'ar' ? 'تراكب موجتين ميكانيكيتين' : 'Superposition de deux ondes mécaniques'}</span>
            </h3>
            <p className="text-xs text-slate-600">
              {lang === 'ar' ? (
                <>
                  عند التقاء موجتين، تتراكبان حيث تُجمع وسعهما لحظة اللقاء (y = y₁ + y₂)، ثم <strong>تواصلان انتشارهما بعد التقاطع دون أي تغيير</strong>: تحتفظ كل موجة بنفس شكلها ونفس سرعتها الأصلية!
                </>
              ) : (
                <>
                  Lorsque deux ondes se croisent, elles se superposent et <strong>continuent à se propager après leur rencontre sans se perturber</strong> (elles gardent la même forme et la même célérité). Lors de leur rencontre, les amplitudes s'ajoutent.
                </>
              )}
            </p>
          </div>

          {/* Card 5: Fundamental Formulas */}
          <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 font-mono text-xs space-y-2">
            <div className="font-bold text-slate-900 font-sans text-xs">
              {lang === 'ar' ? 'العلاقات الرياضية الأساسية:' : 'Relations mathématiques fondamentales :'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <strong>السرعة (Célérité):</strong> v = d / Δt
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <strong>التأخر الزمني (Retard):</strong> τ = SM / v
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <strong>حركة النقطة M:</strong> y<sub>M</sub>(t) = y<sub>S</sub>(t - τ)
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <strong>طول الموجة:</strong> λ = v · T = v / N
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
          >
            {lang === 'ar' ? 'إغلاق' : 'Fermer'}
          </button>
        </div>
      </div>
    </div>
  );
};
