import { useState } from 'react';
import { Bot, Check, ChevronDown, ChevronUp, Leaf, UtensilsCrossed } from 'lucide-react';
import type { DayKey, FastingSeasonKey } from '../types';
import {
  FASTING_SEASONS,
  LOCAL_FOOD_GUIDE,
  WEEKLY_MEAL_PLANS,
  getMealsForDay,
  isFastingDayForMode,
} from '../data/ethiopianMeals';

interface DayModuleViewProps {
  selectedDay: DayKey;
  todayDay: DayKey;
  onSelectDay: (day: DayKey) => void;
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
  completedMeals: Record<string, boolean>;
  onToggleMealCompleted: (mealId: string) => void;
  onAskAiAboutDay: () => void;
}

const BALANCED_MEAL_IMG =
  '/src/assets/images/ethiopian_balanced_meal_1796203362731.jpg';
const FASTING_MEAL_IMG =
  '/src/assets/images/ethiopian_fasting_meal_1796203362606.jpg';

export default function DayModuleView({
  selectedDay,
  todayDay,
  onSelectDay,
  fastingSeasonMode,
  fastingSeasonKey,
  completedMeals,
  onToggleMealCompleted,
  onAskAiAboutDay,
}: DayModuleViewProps) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [showFoodGuide, setShowFoodGuide] = useState<boolean>(false);

  const dayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === selectedDay) ?? WEEKLY_MEAL_PLANS[0];
  const isFastingDay = isFastingDayForMode(selectedDay, fastingSeasonMode);
  const meals = getMealsForDay(selectedDay, fastingSeasonMode);
  const seasonName =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ??
    'የአጽዋማት ወቅት';

  const activeImageSrc = isFastingDay ? FASTING_MEAL_IMG : BALANCED_MEAL_IMG;
  const completedCount = meals.filter((m) => completedMeals[m.id]).length;

  return (
    <div className="space-y-6">
      {/* Calm 7-Day Switcher — One Selected Day Module Shown Below */}
      <section
        aria-label="የቀን ሞጁል መምረጫ"
        className="bg-white border border-slate-200 rounded-2xl p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              የቀናት ሞጁል (አንድ ቀን በአንድ ጊዜ)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {fastingSeasonMode
                ? `${seasonName} — ሁሉም 7 ቀናት 100% የጾም ምግብ ናቸው`
                : 'መደበኛ ሳምንት — ረቡዕ እና ዓርብ 100% የጾም ምግብ ናቸው'}
            </p>
          </div>
          <span className="text-xs font-mono-num text-slate-600">
            የ{dayPlan.dayAm} ምግቦች፡ {completedCount} / {meals.length}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {WEEKLY_MEAL_PLANS.map((plan) => {
            const isSelected = plan.dayKey === selectedDay;
            const isToday = plan.dayKey === todayDay;
            const dayIsFasting = isFastingDayForMode(plan.dayKey, fastingSeasonMode);

            return (
              <button
                key={plan.dayKey}
                type="button"
                onClick={() => onSelectDay(plan.dayKey)}
                className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {plan.dayAm}
                  </span>
                  {isToday && (
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-amber-200' : 'text-emerald-700'
                      }`}
                    >
                      ዛሬ
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] mt-0.5 whitespace-nowrap ${
                    isSelected
                      ? 'text-emerald-100'
                      : dayIsFasting
                        ? 'text-teal-700 font-medium'
                        : 'text-slate-500'
                  }`}
                >
                  {dayIsFasting ? 'ጾም (100%)' : 'መደበኛ'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Single Active Day Module Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section
          aria-labelledby="single-day-module-heading"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
        >
          <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{dayPlan.dayAm}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    isFastingDay ? 'text-teal-700 font-medium' : 'text-slate-600'
                  }
                >
                  {isFastingDay
                    ? '100% የጾም ምግብ (ከእንስሳት ተዋጽኦ ነጻ)'
                    : 'መደበኛ የፍስግ ቀን ምግብ'}
                </span>
              </div>
              <h3
                id="single-day-module-heading"
                className="text-lg font-semibold text-slate-900 mt-1"
              >
                የ{dayPlan.dayAm} የአመጋገብ ሞጁል
              </h3>
            </div>

            <button
              type="button"
              onClick={onAskAiAboutDay}
              className="min-h-[40px] px-4 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Bot className="w-4 h-4 text-emerald-700" />
              <span>ስለ {dayPlan.dayAm} ምግብ AI ጠይቅ</span>
            </button>
          </div>

          <div className="divide-y divide-slate-200 flex-1">
            {meals.map((meal) => {
              const done = Boolean(completedMeals[meal.id]);
              return (
                <div
                  key={meal.id}
                  className={`px-6 py-5 transition-colors ${
                    done ? 'bg-emerald-50/40' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-emerald-800">
                          {meal.slotAm}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{meal.timeAm}</span>
                        <span aria-hidden="true">·</span>
                        <span>{meal.costNoteAm}</span>
                      </div>

                      <h4
                        className={`text-base font-semibold leading-snug ${
                          done ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {meal.titleAm}
                      </h4>

                      <div className="text-xs text-slate-600">
                        <span className="font-medium text-slate-800">መጠን፡ </span>
                        {meal.portionAm}
                        <span aria-hidden="true"> · </span>
                        <span>{meal.ingredientsAm.join('፣ ')}</span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {meal.glycemicTipAm}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleMealCompleted(meal.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        done
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{done ? 'ተበልቷል' : 'በላሁ'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side: Clean Ethiopian Plate Guide */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
            {!imgFailed[activeImageSrc] ? (
              <img
                src={activeImageSrc}
                alt={
                  isFastingDay
                    ? 'በጥቁር ጤፍ እንጀራ፣ ሽሮ፣ ጎመን እና አትክልት የተዘጋጀ የጾም ምሳ'
                    : 'በጥቁር ጤፍ እንጀራ፣ ምስር፣ ጎመን እና ሰላጣ የተዘጋጀ የተመጣጠነ ምግብ'
                }
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgFailed((prev) => ({ ...prev, [activeImageSrc]: true }))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-600">
                {isFastingDay ? (
                  <Leaf className="w-8 h-8 text-teal-700 mb-2" />
                ) : (
                  <UtensilsCrossed className="w-8 h-8 text-emerald-700 mb-2" />
                )}
                <div className="text-sm font-medium text-slate-800">
                  {isFastingDay ? 'የጾም የተመጣጠነ ሳህን' : 'የተመጣጠነ የኢትዮጵያ ምግብ ሳህን'}
                </div>
              </div>
            )}
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
            <div>
              <div className="text-xs font-medium text-teal-800">
                {isFastingDay ? 'የጾም ሳህን መመሪያ' : 'የተመጣጠነ ሳህን መመሪያ'}
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-1">
                ቀላል የሳህን መጠን (Plate Method)
              </h3>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/2 ሳህን</span>
                <span className="text-slate-600 text-right">
                  ጎመን፣ ጥቅል ጎመን፣ ቆስጣ እና ሰላጣ
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/4 ሳህን</span>
                <span className="text-slate-600 text-right">
                  {isFastingDay
                    ? 'ሽሮ፣ ምስር፣ ባቄላ ወይም ሽንብራ'
                    : 'ምስር፣ ሽሮ፣ እንቁላል ወይም ዓሳ'}
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/4 ሳህን</span>
                <span className="text-slate-600 text-right">
                  1 ትንሽ ሙሉ/ጥቁር ጤፍ እንጀራ ወይም ገብስ
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              መጀመሪያ አትክልቱን (ጎመኑን) መብላት የደም ስኳር ድንገት እንዳይጨምር ይከላከላል።
            </p>
          </div>
        </aside>
      </div>

      {/* Collapsible Affordable Local Ethiopian Foods Guide */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowFoodGuide((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              በአካባቢ ገበያ በተመጣጣኝ ዋጋ የሚገኙ የኢትዮጵያ ምግቦች መመሪያ
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ገብስ፣ ሙሉ ጤፍ፣ ምስር፣ ባቄላ፣ ሽንብራ፣ ሽሮ፣ ጎመን፣ ተልባ፣ አቮካዶ እና ዓሳ
            </p>
          </div>
          {showFoodGuide ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showFoodGuide && (
          <div className="border-t border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-6">ምግብ</th>
                  <th className="py-3 px-4">ምድብ</th>
                  <th className="py-3 px-4">የስኳር ተጽዕኖ</th>
                  <th className="py-3 px-6">አጠቃቀም መመሪያ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {LOCAL_FOOD_GUIDE.map((item) => (
                  <tr key={item.nameAm} className="hover:bg-slate-50">
                    <td className="py-3.5 px-6 font-medium text-slate-900">
                      {item.nameAm}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {item.categoryAm}
                      {item.fastingFriendly ? ' · ጾም' : ' · ፍስግ'}
                    </td>
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">
                      <span
                        className={
                          item.giLevel === 'low'
                            ? 'text-emerald-700'
                            : item.giLevel === 'medium'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }
                      >
                        {item.giLabelAm}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 leading-relaxed">
                      {item.guidanceAm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
