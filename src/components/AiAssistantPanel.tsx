import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, Send, RotateCcw, AlertCircle } from 'lucide-react';
import type {
  BloodSugarReading,
  ChatMessage,
  DayKey,
  FastingSeasonKey,
  InsulinLog,
  InsulinScheduleItem,
  MealPlanItem,
} from '../types';
import {
  FASTING_SEASONS,
  PATIENT_PROFILE,
  TIMING_SHORT_LABELS,
  WEEKLY_MEAL_PLANS,
  getMealsForDay,
  getTodayDateKey,
  isFastingDayForMode,
} from '../data/ethiopianMeals';

interface AiAssistantPanelProps {
  selectedDay: DayKey;
  todayDay: DayKey;
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
  readings: BloodSugarReading[];
  insulinSchedules: InsulinScheduleItem[];
  insulinLogs: InsulinLog[];
  messages: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  onResetChat: () => void;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const hours = date.getHours().toString().padStart(2, '0');
  const mins = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${mins}`;
}

export default function AiAssistantPanel({
  selectedDay,
  todayDay,
  fastingSeasonMode,
  fastingSeasonKey,
  readings,
  insulinSchedules,
  insulinLogs,
  messages,
  onAddMessage,
  onResetChat,
  pendingPrompt,
  onClearPendingPrompt,
}: AiAssistantPanelProps) {
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const dayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === selectedDay) ?? WEEKLY_MEAL_PLANS[0];
  const isFastingDay = isFastingDayForMode(selectedDay, fastingSeasonMode);
  const seasonName =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ??
    'የአጽዋማት ወቅት';
  const todayMeals: MealPlanItem[] = getMealsForDay(selectedDay, fastingSeasonMode);

  const todayDateKey = getTodayDateKey();
  const todayInsulinLogs = insulinLogs.filter(
    (l) => l.dateKey === todayDateKey && l.status === 'taken'
  );

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.recordedAtIso).getTime() - new Date(a.recordedAtIso).getTime()
  );
  const latestReading = sortedReadings[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestampIso: new Date().toISOString(),
    };

    const nextHistory = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    onAddMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          context: {
            profile: {
              nameAm: PATIENT_PROFILE.nameAm,
              nameEn: PATIENT_PROFILE.nameEn,
              age: PATIENT_PROFILE.age,
              genderAm: PATIENT_PROFILE.genderAm,
              targetFastingRange: `${PATIENT_PROFILE.targetFastingMin}-${PATIENT_PROFILE.targetFastingMax}`,
              targetPostMealMax: PATIENT_PROFILE.targetPostMealMax,
            },
            currentDayAm: dayPlan.dayAm,
            isActualToday: selectedDay === todayDay,
            isFastingDay,
            fastingSeasonMode,
            fastingSeasonNameAm: seasonName,
            todayMeals: todayMeals.map((m) => ({
              slotAm: m.slotAm,
              titleAm: m.titleAm,
              portionAm: m.portionAm,
              isFasting: m.isFasting,
            })),
            recentReadings: sortedReadings.slice(0, 6).map((r) => ({
              valueMgDl: r.valueMgDl,
              timingAm: TIMING_SHORT_LABELS[r.timing],
              recordedAtLabel: formatTimeShort(r.recordedAtIso),
              note: r.note,
            })),
            insulinSchedule: insulinSchedules
              .filter((s) => s.enabled)
              .map((s) => ({
                labelAm: s.labelAm,
                insulinTypeAm: s.insulinTypeAm,
                doseUnits: s.doseUnits,
                time24: s.time24,
                takenToday: todayInsulinLogs.some((l) => l.scheduleId === s.id),
              })),
            recentInsulinLogs: todayInsulinLogs.map((l) => ({
              labelAm: l.labelAm,
              doseUnits: l.doseUnits,
              takenAtLabel: formatTimeShort(l.takenAtIso),
            })),
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'ከAI ረዳቱ መልስ ማግኘት አልተቻለም። እባክዎ ደግመው ይሞክሩ።'
        );
      }

      const modelMessage: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestampIso: new Date().toISOString(),
      };
      onAddMessage(modelMessage);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'ከAI ረዳቱ ጋር በመገናኘት ላይ ስህተት ተፈጥሯል።';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (pendingPrompt && !isLoading) {
      const promptToRun = pendingPrompt;
      onClearPendingPrompt?.();
      void sendQuestion(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  const quickPrompts = isFastingDay
    ? [
        `ዛሬ ${dayPlan.dayAm} (ጾም) ላይ የስኳር ንባቤን፣ ምግቤንና ኢንሱሊኔን አገናዝበህ ምከረኝ`,
        'ኢንሱሊን ከወሰድኩ በኋላ በጾም ቁርስ ምን ያህል ቆይቼ ልብላ?',
        'በጾም ወቅት ከስጋ እና እንቁላል ውጭ ፕሮቲን ከምን ላግኝ?',
        'ስኳሬ ከ180 mg/dL በላይ ቢሆን በምግብና መርፌ ምን ላስተካክል?',
      ]
    : [
        `ዛሬ ${dayPlan.dayAm} የስኳር ንባቤን፣ ምግቤንና ኢንሱሊኔን አገናዝበህ ምከረኝ`,
        'ከምሽት ኢንሱሊን በኋላ እራት ምን ያህል ጥቁር ጤፍ እንጀራ ልብላ?',
        'በዝቅተኛ ዋጋ የሚገኙ ለስኳር ህመም ተስማሚ ምግቦች ምንድናቸው?',
        'ስኳሬ ከ70 mg/dL በታች ቢወርድ ስለ ምግብ እና መርፌ ምን ላድርግ?',
      ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Connected Live Context Summary */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
            <Bot className="w-4 h-4" />
            <span>ከመገለጫዎ ጋር የተገናኘ ረዳት</span>
          </div>
          <h2 className="text-base font-semibold text-slate-900 mt-1">
            AI ረዳቱ የሚጠቀመው ወቅታዊ መረጃ
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            ጥያቄ ሲጠይቁ ረዳቱ እነዚህን ትክክለኛ መረጃዎች በራስ-ሰር አይቶ ተግባራዊ የአማርኛ ምክር ይሰጥዎታል።
          </p>
        </div>

        <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
          <div className="py-3 flex justify-between gap-3">
            <dt className="text-slate-500">ተጠቃሚ</dt>
            <dd className="font-medium text-slate-900 text-right">
              {PATIENT_PROFILE.nameAm} · {PATIENT_PROFILE.age} ዓመት ({PATIENT_PROFILE.genderAm})
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <dt className="text-slate-500">የተመረጠው ቀን</dt>
            <dd className="font-medium text-slate-900 text-right">
              {dayPlan.dayAm} {selectedDay === todayDay ? '(ዛሬ)' : ''}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <dt className="text-slate-500">የጾም ሁኔታ</dt>
            <dd
              className={`font-medium text-right ${
                isFastingDay ? 'text-teal-700' : 'text-slate-900'
              }`}
            >
              {fastingSeasonMode
                ? `${seasonName} (100% ጾም)`
                : isFastingDay
                  ? 'የሳምንቱ የጾም ቀን (100% ጾም)'
                  : 'መደበኛ የፍስግ ቀን'}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <dt className="text-slate-500">የቅርብ ስኳር ንባብ</dt>
            <dd className="font-mono-num font-semibold text-slate-900 text-right">
              {latestReading
                ? `${latestReading.valueMgDl} mg/dL (${TIMING_SHORT_LABELS[latestReading.timing]})`
                : 'ንባብ የለም'}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <dt className="text-slate-500">የዛሬ ኢንሱሊን</dt>
            <dd className="font-mono-num font-semibold text-emerald-800 text-right">
              {todayInsulinLogs.length} / {insulinSchedules.filter((s) => s.enabled).length} ተወስዷል
            </dd>
          </div>
        </dl>

        <div className="text-xs text-slate-500 leading-relaxed">
          <strong className="text-slate-700">የደህንነት ማሳሰቢያ፡ </strong>
          ይህ ረዳት የዕለት ተዕለት የምግብ እና የአኗኗር መመሪያ ይሰጣል። የመድኃኒት ወይም የኢንሱሊን መጠን ለመቀየር ሁልጊዜ ሐኪምዎን ያማክሩ።
        </div>
      </aside>

      {/* Right: Conversation Area */}
      <section
        aria-label="የAI የአማርኛ ውይይት"
        className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[540px] max-h-[720px]"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              የግል የአመጋገብ እና ስኳር ረዳት
            </h3>
            <p className="text-xs text-slate-500">
              {dayPlan.dayAm} · {isFastingDay ? 'የጾም ምክር ነቅቷል' : 'መደበኛ ቀን'}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetChat}
            className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ውይይት አጽዳ</span>
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[11px] text-slate-400 mb-1 px-1">
                  {isUser ? PATIENT_PROFILE.nameAm : 'የጤና ረዳት'} ·{' '}
                  <span className="font-mono-num">
                    {formatTimeShort(msg.timestampIso)}
                  </span>
                </div>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex flex-col items-start">
              <div className="text-[11px] text-slate-400 mb-1 px-1">
                የጤና ረዳት
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600">
                መልስ በማዘጋጀት ላይ ነው...
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-xs"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Quick Prompts + Input */}
        <div className="border-t border-slate-200 p-4 space-y-3 bg-slate-50/70 rounded-b-xl">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => void sendQuestion(prompt)}
                className="min-h-[36px] px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-600 hover:text-emerald-800 rounded-lg text-xs text-slate-700 transition-colors text-left cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="በአማርኛ ጥያቄዎን ይጻፉ (ለምሳሌ፡ ዛሬ ምሳ ስንት እንጀራ ልብላ?)..."
              className="flex-1 min-h-[44px] px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>ላክ</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
