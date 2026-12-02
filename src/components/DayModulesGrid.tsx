import { Check, ArrowRight } from 'lucide-react';
import type { DayKey, FastingSeasonKey } from '../types';
import {
  FASTING_SEASONS,
  WEEKLY_MEAL_PLANS,
  getMealsForDay,
  isFastingDayForMode,
} from '../data/ethiopianMeals';

interface DayModulesGridProps {
  todayDay: DayKey;
  selectedDay: DayKey;
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
  completedMeals: Record<string, boolean>;
  onToggleMealCompleted: (mealId: string) => void;
  onOpenDayModule: (day: DayKey) => void;
}

export default function DayModulesGrid({
  todayDay,
  selectedDay,
  fastingSeasonMode,
  fastingSeasonKey,
  completedMeals,
  onToggleMealCompleted,
  onOpenDayModule,
}: DayModulesGridProps) {
  const seasonNameAm =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ??
    'የአጽዋማት ወቅት';

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            የ7ቱ ቀናት ራሳቸውን የቻሉ የምግብ ሞጁሎች
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {fastingSeasonMode
              ? `${seasonNameAm} ነቅቷል — እያንዳንዱ ቀን 100% የጾም ምግብ ሞጁል ነው`
              : 'እያንዳንዱ ቀን በራሱ ሞጁል ተቀምጧል — ረቡዕ እና ዓርብ 100% የጾም ምግብ ናቸው'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {WEEKLY_MEAL_PLANS.map((plan) => {
          const isToday = plan.dayKey === todayDay;
          const isSelected = plan.dayKey === selectedDay;
          const isFasting = isFastingDayForMode(plan.dayKey, fastingSeasonMode);
          const meals = getMealsForDay(plan.dayKey, fastingSeasonMode);
          const doneCount = meals.filter((m) => completedMeals[m.id]).length;

          return (
            <article
              key={plan.dayKey}
              className={`bg-white rounded-xl border flex flex-col justify-between transition-colors ${
                isSelected ? 'border-emerald-700' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {plan.dayAm}
                      </h3>
                      {isToday && (
                        <span className="text-xs font-semibold text-emerald-700">
                          · ዛሬ
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs mt-0.5 font-medium ${
                        isFasting ? 'text-teal-700' : 'text-slate-500'
                      }`}
                    >
                      {isFasting ? '100% የጾም ሞጁል' : 'ፍስግ / መደበኛ ሞጁል'}
                    </div>
                  </div>

                  <div className="text-xs font-mono-num text-slate-600">
                    {doneCount}/{meals.length}
                  </div>
                </div>

                <div className="divide-y divide-slate-200">
                  {meals.map((meal) => {
                    const done = Boolean(completedMeals[meal.id]);
                    return (
                      <div
                        key={meal.id}
                        className="px-5 py-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-semibold text-emerald-800">
                            {meal.slotAm} ·{' '}
                            <span className="font-mono-num text-slate-500 font-normal">
                              {meal.timeAm}
                            </span>
                          </div>
                          <div
                            className={`text-xs mt-0.5 leading-relaxed ${
                              done ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}
                          >
                            {meal.titleAm}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMealCompleted(meal.id)}
                          aria-label={`${plan.dayAm} ${meal.slotAm} በላሁ`}
                          className={`min-h-[36px] min-w-[36px] rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            done
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'bg-white border-slate-300 text-slate-400 hover:text-emerald-700'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 rounded-b-xl flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {isFasting ? 'ከስጋና ወተት ነጻ' : 'የተመጣጠነ ፕሮቲን'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDayModule(plan.dayKey)}
                  className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>የ{plan.dayAm}ን ሙሉ መጠን እይ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
