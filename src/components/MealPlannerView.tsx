import { useState } from 'react';
import { Check, Leaf, UtensilsCrossed } from 'lucide-react';
import type { DayKey, FastingSeasonKey, MealPlanItem } from '../types';
import {
  FASTING_SEASONS,
  LOCAL_FOOD_GUIDE,
  WEEKLY_MEAL_PLANS,
  getMealsForDay,
  isFastingDayForMode,
} from '../data/ethiopianMeals';

interface MealPlannerViewProps {
  selectedDay: DayKey;
  todayDay: DayKey;
  onSelectDay: (day: DayKey) => void;
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
  completedMeals: Record<string, boolean>;
  onToggleMealCompleted: (mealId: string) => void;
  onAskAiAboutMeal: (meal: MealPlanItem) => void;
}

const BALANCED_MEAL_IMG =
  '/src/assets/images/ethiopian_balanced_meal_1796203362731.jpg';
const FASTING_MEAL_IMG =
  '/src/assets/images/ethiopian_fasting_meal_1796203362606.jpg';

export default function MealPlannerView({
  selectedDay,
  todayDay,
  onSelectDay,
  fastingSeasonMode,
  fastingSeasonKey,
  completedMeals,
  onToggleMealCompleted,
  onAskAiAboutMeal,
}: MealPlannerViewProps) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [foodFilter, setFoodFilter] = useState<'all' | 'fasting'>('all');

  const dayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === selectedDay) ?? WEEKLY_MEAL_PLANS[0];
  const isFastingDay = isFastingDayForMode(selectedDay, fastingSeasonMode);
  const meals = getMealsForDay(selectedDay, fastingSeasonMode);
  const seasonName =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ??
    'የአጽዋማት ወቅት';

  const activeImageSrc = isFastingDay ? FASTING_MEAL_IMG : BALANCED_MEAL_IMG;
  const completedCount = meals.filter((m) => completedMeals[m.id]).length;

  const filteredFoodGuide =
    foodFilter === 'fasting'
      ? LOCAL_FOOD_GUIDE.filter((item) => item.fastingFriendly)
      : LOCAL_FOOD_GUIDE;

  return (
    <div className="space-y-8">
      {/* Day Selector Bar */}
      <section aria-label="የሳምንቱ ቀናት መምረጫ" className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              የሳምንቱ የምግብ መርሃ ግብር
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {fastingSeasonMode
                ? `${seasonName} ነቅቷል — ሰኞ እስከ እሑድ ሁሉም 7 ቀናት 100% የጾም ምግብ ናቸው`
                : 'መደበኛ ሳምንት — ረቡዕ እና ዓርብ 100% የጾም (ከእንስሳት ተዋጽኦ ነጻ) ምግቦች ናቸው'}
            </p>
          </div>
          <div className="text-xs text-slate-600 font-mono-num">
            ዛሬ የተጠናቀቁ ምግቦች፡ {completedCount} / {meals.length}
          </div>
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
                className={`min-h-[56px] px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col justify-between ${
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
                        isSelected ? 'text-emerald-100' : 'text-emerald-700'
                      }`}
                    >
                      ዛሬ
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] mt-1 whitespace-nowrap ${
                    isSelected
                      ? 'text-emerald-100'
                      : dayIsFasting
                        ? 'text-teal-700 font-medium'
                        : 'text-slate-500'
                  }`}
                >
                  {dayIsFasting ? 'ጾም (100%)' : 'ፍስግ / መደበኛ'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Meals + Visual Plate Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Meal List */}
        <section
          aria-labelledby="daily-meals-heading"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
        >
          <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{dayPlan.dayAm}</span>
                <span aria-hidden="true">·</span>
                <span className={isFastingDay ? 'text-teal-700 font-medium' : 'text-slate-600'}>
                  {isFastingDay
                    ? '100% የጾም ምግብ (ከስጋ፣ እንቁላልና ወተት ነጻ)'
                    : 'መደበኛ የፍስግ ቀን ምግብ'}
                </span>
              </div>
              <h3
                id="daily-meals-heading"
                className="text-lg font-semibold text-slate-900 mt-1"
              >
                የ{dayPlan.dayAm} የተመጣጠነ የስኳር ህመም ምግብ ዝርዝር
              </h3>
            </div>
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
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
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
                          done ? 'text-slate-600 line-through' : 'text-slate-900'
                        }`}
                      >
                        {meal.titleAm}
                      </h4>

                      <div className="text-xs text-slate-600">
                        <span className="font-medium text-slate-700">ግብዓቶች፡ </span>
                        {meal.ingredientsAm.join(' · ')}
                      </div>

                      <div className="text-xs text-slate-700">
                        <span className="font-medium text-slate-900">ትክክለኛ መጠን፡ </span>
                        {meal.portionAm}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                        <span className="font-medium text-emerald-800">የጤና ምክር፡ </span>
                        {meal.glycemicTipAm}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleMealCompleted(meal.id)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                          done
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{done ? 'ተበልቷል' : 'በላሁ'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onAskAiAboutMeal(meal)}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        AI ጠይቅ
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side: Visual Plate Guide & Portion Method */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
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
                {isFastingDay ? 'የጾም ሳህን አቀማመጥ' : 'የተመጣጠነ ሳህን አቀማመጥ'}
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-1">
                ቀላል የኢትዮጵያ የሳህን መመሪያ
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                ውድ ፍሬዘውድ፣ ውድ ወጪ ሳያስፈልግ በቤት ውስጥ ያለውን ምግብ በዚህ መጠን በሳህን ላይ ማከፋፈል የደም ስኳርን በጥሩ ሁኔታ ይቆጣጠራል፦
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/2 ሳህን (ግማሹ)</span>
                <span className="text-slate-600 text-right">
                  ጎመን፣ ቆስጣ፣ ጥቅል ጎመን እና የቲማቲም ሰላጣ
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/4 ሳህን (ሩብ)</span>
                <span className="text-slate-600 text-right">
                  {isFastingDay
                    ? 'ሽሮ፣ ምስር ወጥ፣ ክክ ወይም የተቀቀለ ባቄላ'
                    : 'ምስር፣ ሽሮ፣ እንቁላል፣ ዓሳ ወይም ቀጭን ስጋ'}
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-3">
                <span className="font-semibold text-slate-900">1/4 ሳህን (ሩብ)</span>
                <span className="text-slate-600 text-right">
                  ጥቁር ጤፍ እንጀራ (1 ትንሽ) ወይም የገብስ ቆሎ/ገንፎ
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-800">ዋና ምክር፡ </strong>
              ምግብ ሲጀምሩ መጀመሪያ ጎመኑንና ሰላጣውን ይብሉ፤ ከዚያ እንጀራውንና ወጡን መብላት የስኳር መጠን ድንገት እንዳይነሳ ያደርጋል።
            </div>
          </div>
        </aside>
      </div>

      {/* Affordable Local Food Glycemic Guide */}
      <section
        aria-labelledby="local-food-guide-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3
              id="local-food-guide-heading"
              className="text-base font-semibold text-slate-900"
            >
              በአካባቢ ገበያ በተመጣጣኝ ዋጋ የሚገኙ ምግቦች መመሪያ
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ለስኳር ህመም ቁጥጥር ተስማሚ የሆኑ እና መቀነስ ያለባቸው የኢትዮጵያ ምግቦች
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="የምግብ አይነት አጣራ"
          >
            <button
              type="button"
              onClick={() => setFoodFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                foodFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ሁሉም ምግቦች
            </button>
            <button
              type="button"
              onClick={() => setFoodFilter('fasting')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                foodFilter === 'fasting'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              የጾም ምግቦች ብቻ
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-6">ምግብ</th>
                <th className="py-3 px-4">ምድብ</th>
                <th className="py-3 px-4">የስኳር ተጽዕኖ</th>
                <th className="py-3 px-6">አጠቃቀም መመሪያ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredFoodGuide.map((item) => (
                <tr key={item.nameAm} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-6 font-medium text-slate-900">
                    {item.nameAm}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {item.categoryAm}
                    {item.fastingFriendly ? ' · ጾም' : ' · ፍስግ'}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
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
                  <td className="py-3.5 px-6 text-xs text-slate-600 leading-relaxed">
                    {item.guidanceAm}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
