import { useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  Pencil,
  Save,
  X,
  Settings2,
  Syringe,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  BloodSugarReading,
  BloodSugarTiming,
  InsulinLog,
  InsulinScheduleItem,
  InsulinTimingKey,
  MealPlanItem,
} from '../types';
import {
  BLOOD_SUGAR_PRESET_LOV,
  INSULIN_DOSE_LOV,
  INSULIN_TIMING_LOV,
  INSULIN_TYPE_LOV,
  SUGAR_NOTE_LOV,
  TIMING_LABELS,
  getTodayDateKey,
} from '../data/ethiopianMeals';

interface DailyCheckInCardProps {
  dayAm: string;
  todayMeals: MealPlanItem[];
  completedMeals: Record<string, boolean>;
  schedules: InsulinScheduleItem[];
  insulinLogs: InsulinLog[];
  notificationPermission: string;
  onSaveCheckIn: (params: {
    glucoseMgDl?: number;
    timing: BloodSugarTiming;
    note?: string;
    mealIdToComplete?: string;
    insulinScheduleToLog?: InsulinScheduleItem;
  }) => void;
  onRequestNotifications: () => void;
  onTestAlarm: () => void;
  onAddSchedule: (item: Omit<InsulinScheduleItem, 'id'>) => void;
  onUpdateSchedule: (
    id: string,
    updates: Partial<Pick<InsulinScheduleItem, 'labelAm' | 'insulinTypeAm' | 'doseUnits' | 'time24'>>
  ) => void;
  onToggleScheduleEnabled: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
}

export default function DailyCheckInCard({
  dayAm,
  todayMeals,
  completedMeals,
  schedules,
  insulinLogs,
  notificationPermission,
  onSaveCheckIn,
  onRequestNotifications,
  onTestAlarm,
  onAddSchedule,
  onUpdateSchedule,
  onToggleScheduleEnabled,
  onDeleteSchedule,
}: DailyCheckInCardProps) {
  const [glucoseInput, setGlucoseInput] = useState<string>('');
  const [timing, setTiming] = useState<BloodSugarTiming>('fasting');
  const [note, setNote] = useState<string>('');
  const [selectedMealId, setSelectedMealId] = useState<string>('');
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [scheduleDraft, setScheduleDraft] = useState({ labelAm: '', insulinTypeAm: '', doseUnits: 10, time24: '07:00' });

  // Collapsible alarm settings drawer
  const [showAlarmSettings, setShowAlarmSettings] = useState<boolean>(false);
  const [newTimingKey, setNewTimingKey] = useState<InsulinTimingKey>('before_lunch');
  const [newType, setNewType] = useState<string>(INSULIN_TYPE_LOV[0]);
  const [newDose, setNewDose] = useState<number>(10);
  const [newTime, setNewTime] = useState<string>('12:30');

  const todayKey = getTodayDateKey();
  const todayLogs = insulinLogs.filter(
    (l) => l.dateKey === todayKey && l.status === 'taken'
  );

  function handleCheckInSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFeedbackMsg(null);

    const hasGlucose = glucoseInput.trim().length > 0;
    let parsedGlucose: number | undefined;

    if (hasGlucose) {
      const n = Number(glucoseInput);
      if (Number.isNaN(n) || n < 25 || n > 650) {
        setFormError('እባክዎ ትክክለኛ የደም ስኳር ቁጥር (ከ 25 እስከ 650 mg/dL) ያስገቡ።');
        return;
      }
      parsedGlucose = Math.round(n);
    }

    if (!hasGlucose && !selectedMealId && !selectedScheduleId) {
      setFormError('እባክዎ ቢያንስ አንድ መረጃ (ስኳር፣ ምግብ ወይም ኢንሱሊን) ይምረጡ።');
      return;
    }

    const scheduleObj = schedules.find((s) => s.id === selectedScheduleId);

    onSaveCheckIn({
      glucoseMgDl: parsedGlucose,
      timing,
      note: note.trim() || undefined,
      mealIdToComplete: selectedMealId || undefined,
      insulinScheduleToLog: scheduleObj,
    });

    setGlucoseInput('');
    setNote('');
    setSelectedMealId('');
    setSelectedScheduleId('');
    setFeedbackMsg('የዕለቱ መረጃዎ በተሳካ ሁኔታ ተመዝግቧል።');
  }

  function handleAddScheduleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!newTime) return;
    onAddSchedule({
      labelAm: `ኢንሱሊን (${INSULIN_TIMING_LOV[newTimingKey].split(' (')[0]})`,
      insulinTypeAm: newType,
      doseUnits: newDose,
      time24: newTime,
      timingKey: newTimingKey,
      enabled: true,
    });
  }

  return (
    <section
      id="daily-checkin-card"
      aria-labelledby="checkin-heading"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="checkin-heading" className="text-base font-semibold text-slate-900">
            የዕለቱ ፈጣን ምዝገባ (LOV) — {dayAm}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            የደም ስኳርዎን፣ የበሉትን ምግብ እና የኢንሱሊን መርፌዎን ከዝርዝር (LOV) በአንድ ቦታ ይመዝግቡ።
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAlarmSettings((prev) => !prev)}
          className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5 text-emerald-700" />
          <span>{showAlarmSettings ? 'የአላርም ቅንብርን ደብቅ' : 'የመርፌ ሰዓት እና አላርም ቅንብር'}</span>
        </button>
      </div>

      {/* Main LOV Check-In Form */}
      <form onSubmit={handleCheckInSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Blood Sugar LOV */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-800">
              1. የደም ስኳር መለኪያ (mg/dL)
            </div>

            <div>
              <label
                htmlFor="checkin-glucose-lov"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                ፈጣን ቁጥር ምረጥ (LOV) ወይም በእጅ አስገባ
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  id="checkin-glucose-lov"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setGlucoseInput(e.target.value);
                  }}
                  className="min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="">ዝርዝር (LOV)...</option>
                  {BLOOD_SUGAR_PRESET_LOV.map((val) => (
                    <option key={val} value={String(val)}>
                      {val} mg/dL
                    </option>
                  ))}
                </select>

                <input
                  id="glucose-value"
                  type="number"
                  inputMode="numeric"
                  min={25}
                  max={650}
                  placeholder="ለምሳሌ 122"
                  value={glucoseInput}
                  onChange={(e) => setGlucoseInput(e.target.value)}
                  className="min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="checkin-timing-lov"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                የተለካበት ጊዜ (LOV)
              </label>
              <select
                id="checkin-timing-lov"
                value={timing}
                onChange={(e) => setTiming(e.target.value as BloodSugarTiming)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {(Object.keys(TIMING_LABELS) as BloodSugarTiming[]).map((key) => (
                  <option key={key} value={key}>
                    {TIMING_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Column 2: Meal Eaten LOV */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-800">
              2. የበሉት ምግብ ({dayAm})
            </div>

            <div>
              <label
                htmlFor="checkin-meal-lov"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                የዛሬን ምግብ ምረጥ (LOV)
              </label>
              <select
                id="checkin-meal-lov"
                value={selectedMealId}
                onChange={(e) => setSelectedMealId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="">ምግብ አልተመረጠም (አማራጭ)...</option>
                {todayMeals.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.slotAm}: {m.titleAm}
                    {completedMeals[m.id] ? ' (ተበልቷል)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="checkin-note-lov"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                ማስታወሻ (LOV)
              </label>
              <select
                id="checkin-note-lov"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="">ማስታወሻ ይምረጡ (አማራጭ)...</option>
                {SUGAR_NOTE_LOV.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Column 3: Insulin Dose LOV */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-800">
              3. የኢንሱሊን መርፌ (LOV)
            </div>

            <div>
              <label
                htmlFor="checkin-insulin-lov"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                የተወሰደ መርፌ ምረጥ (LOV)
              </label>
              <select
                id="checkin-insulin-lov"
                value={selectedScheduleId}
                onChange={(e) => setSelectedScheduleId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="">መርፌ አልተመረጠም (አማራጭ)...</option>
                {schedules.map((s) => {
                  const taken = todayLogs.some((l) => l.scheduleId === s.id);
                  return (
                    <option key={s.id} value={s.id}>
                      {s.time24} · {s.labelAm} ({s.doseUnits} IU)
                      {taken ? ' — ዛሬ ተወስዷል' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="pt-5">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>መዝግብ</span>
              </button>
            </div>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
          >
            {formError}
          </div>
        )}

        {feedbackMsg && (
          <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}
      </form>

      {/* Collapsible Insulin Alarm Schedule Drawer */}
      {showAlarmSettings && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-emerald-700" />
              <h3 className="text-sm font-semibold text-slate-900">
                የመርፌ ሰዓት አላርም ቅንብር
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTestAlarm}
                className="min-h-[40px] px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>አላርም ሞክር</span>
              </button>

              {notificationPermission !== 'granted' &&
                notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={onRequestNotifications}
                    className="min-h-[40px] px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5 text-emerald-700" />
                    <span>ማሳወቂያ ፍቀድ</span>
                  </button>
                )}
            </div>
          </div>

          <p className="text-xs text-slate-500">ማሳወቂያዎች በዚህ መተግበሪያ ይሰራሉ፤ የስልኩን ዋና አላርም በቀጥታ መቆጣጠር በድር አሳሽ አይደገፍም። የማሳወቂያ ፈቃድ ያብሩ።</p>

          {/* Existing schedules */}
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {schedules.map((s) => (
              <div key={s.id} className="px-4 py-3 space-y-3 text-xs">
                {editingScheduleId === s.id ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 items-end">
                    <label className="space-y-1">ስም<input aria-label="የአላርም ስም" value={scheduleDraft.labelAm} onChange={(e) => setScheduleDraft({ ...scheduleDraft, labelAm: e.target.value })} className="w-full min-h-10 rounded-lg border px-2" /></label>
                    <label className="space-y-1">አይነት<input aria-label="የኢንሱሊን አይነት" value={scheduleDraft.insulinTypeAm} onChange={(e) => setScheduleDraft({ ...scheduleDraft, insulinTypeAm: e.target.value })} className="w-full min-h-10 rounded-lg border px-2" /></label>
                    <label className="space-y-1">መጠን (IU)<input aria-label="የኢንሱሊን መጠን" type="number" min="1" max="200" value={scheduleDraft.doseUnits} onChange={(e) => setScheduleDraft({ ...scheduleDraft, doseUnits: Number(e.target.value) })} className="w-full min-h-10 rounded-lg border px-2" /></label>
                    <label className="space-y-1">ሰዓት<input aria-label="የአላርም ሰዓት" type="time" value={scheduleDraft.time24} onChange={(e) => setScheduleDraft({ ...scheduleDraft, time24: e.target.value })} className="w-full min-h-10 rounded-lg border px-2" /></label>
                    <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
                      <button type="button" onClick={() => { onUpdateSchedule(s.id, scheduleDraft); setEditingScheduleId(null); }} className="min-h-10 px-3 rounded-lg bg-emerald-700 text-white inline-flex items-center gap-2"><Save className="w-4 h-4" />ለውጡን አስቀምጥ</button>
                      <button type="button" onClick={() => setEditingScheduleId(null)} className="min-h-10 px-3 rounded-lg border inline-flex items-center gap-2"><X className="w-4 h-4" />ሰርዝ</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-700" /><span className="font-mono-num font-semibold text-slate-900">{s.time24}</span><span className="text-slate-400">·</span><span className="font-medium text-slate-800">{s.labelAm}</span><span className="text-slate-400">·</span><span className="font-mono-num text-emerald-800 font-semibold">{s.doseUnits} IU</span><span className="text-slate-400">·</span><span className="text-slate-500">{s.insulinTypeAm}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => { setEditingScheduleId(s.id); setScheduleDraft({ labelAm: s.labelAm, insulinTypeAm: s.insulinTypeAm, doseUnits: s.doseUnits, time24: s.time24 }); }} aria-label={`${s.labelAm} አርትዕ`} className="p-2 rounded-md border text-emerald-800 hover:bg-emerald-50"><Pencil className="w-4 h-4" /></button>
                      <button type="button" onClick={() => onToggleScheduleEnabled(s.id)} className="px-3 py-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50">{s.enabled ? 'አላርም በርቷል' : 'አላርም ጠፍቷል'}</button>
                      <button type="button" onClick={() => onDeleteSchedule(s.id)} aria-label={`${s.labelAm} ሰርዝ`} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add new schedule row */}
          <form
            onSubmit={handleAddScheduleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs text-slate-600 mb-1">ጊዜ (LOV)</label>
              <select
                value={newTimingKey}
                onChange={(e) => setNewTimingKey(e.target.value as InsulinTimingKey)}
                className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
              >
                {(Object.keys(INSULIN_TIMING_LOV) as InsulinTimingKey[]).map((k) => (
                  <option key={k} value={k}>
                    {INSULIN_TIMING_LOV[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">ዓይነት (LOV)</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
              >
                {INSULIN_TYPE_LOV.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">መጠን (LOV)</label>
              <select
                value={newDose}
                onChange={(e) => setNewDose(Number(e.target.value))}
                className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono-num"
              >
                {INSULIN_DOSE_LOV.map((u) => (
                  <option key={u} value={u}>
                    {u} IU
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">ሰዓት</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full min-h-[40px] px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono-num"
              />
            </div>

            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Syringe className="w-3.5 h-3.5" />
              <span>ሰዓት ጨምር</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
