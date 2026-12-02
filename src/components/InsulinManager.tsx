import { useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  Syringe,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { InsulinLog, InsulinScheduleItem, InsulinTimingKey } from '../types';
import {
  INSULIN_DOSE_LOV,
  INSULIN_TIMING_LOV,
  INSULIN_TYPE_LOV,
  getTodayDateKey,
} from '../data/ethiopianMeals';

interface InsulinManagerProps {
  schedules: InsulinScheduleItem[];
  logs: InsulinLog[];
  notificationPermission: string;
  onRequestNotifications: () => void;
  onTestAlarm: () => void;
  onAddSchedule: (item: Omit<InsulinScheduleItem, 'id'>) => void;
  onToggleScheduleEnabled: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
  onLogDose: (schedule: InsulinScheduleItem) => void;
  onDeleteLog: (id: string) => void;
}

function formatTimeAm(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${month}/${day} · ${h}:${m}`;
}

export default function InsulinManager({
  schedules,
  logs,
  notificationPermission,
  onRequestNotifications,
  onTestAlarm,
  onAddSchedule,
  onToggleScheduleEnabled,
  onDeleteSchedule,
  onLogDose,
  onDeleteLog,
}: InsulinManagerProps) {
  const [timingKey, setTimingKey] = useState<InsulinTimingKey>('before_lunch');
  const [insulinTypeAm, setInsulinTypeAm] = useState<string>(INSULIN_TYPE_LOV[0]);
  const [doseUnits, setDoseUnits] = useState<number>(10);
  const [time24, setTime24] = useState<string>('12:30');
  const [formError, setFormError] = useState<string | null>(null);

  const todayKey = getTodayDateKey();
  const todayLogs = logs.filter((l) => l.dateKey === todayKey && l.status === 'taken');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!time24) {
      setFormError('እባክዎ ትክክለኛ ሰዓት ይምረጡ።');
      return;
    }
    setFormError(null);
    onAddSchedule({
      labelAm: `ኢንሱሊን (${INSULIN_TIMING_LOV[timingKey].split(' (')[0]})`,
      insulinTypeAm,
      doseUnits,
      time24,
      timingKey,
      enabled: true,
    });
  }

  return (
    <div className="space-y-6">
      {/* Alarm Controls Banner */}
      <section
        aria-label="የመርፌ ማሳወቂያ እና አላርም ቅንብር"
        className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
            <BellRing className="w-4 h-4" />
            <span>የመርፌ ሰዓት አላርም እና ማሳወቂያ</span>
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            የኢንሱሊን መርፌ ሰዓት ማስታወሻ
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            የመርፌ ሰዓቱ ሲደርስ ሲስተሙ በድምጽ አላርም እና በስክሪን ማሳወቂያ ያስታውስዎታል። የመርፌ መጠንን ለመቀየር ሁልጊዜ ሐኪምዎን ያማክሩ።
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onTestAlarm}
            className="min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>የአላርም ድምጽ ሞክር</span>
          </button>

          {notificationPermission !== 'granted' &&
            notificationPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestNotifications}
                className="min-h-[44px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Bell className="w-4 h-4 text-emerald-700" />
                <span>የአሳሽ ማሳወቂያ ፍቀድ</span>
              </button>
            )}

          {notificationPermission === 'granted' && (
            <span className="text-xs text-emerald-700 font-medium px-2">
              የአሳሽ ማሳወቂያ ነቅቷል
            </span>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add New Schedule with LOVs */}
        <section
          aria-labelledby="add-insulin-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6"
        >
          <div className="flex items-center gap-2 mb-1">
            <Syringe className="w-4 h-4 text-emerald-700" />
            <h3 id="add-insulin-heading" className="text-base font-semibold text-slate-900">
              አዲስ የመርፌ ሰዓት ጨምር (LOV)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            ከተዘጋጁ ዝርዝሮች (LOV) በቀላሉ በመምረጥ የመርፌ ሰዓትዎን ያዋቅሩ።
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="ins-timing-lov"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                የመርፌ ጊዜ (LOV)
              </label>
              <select
                id="ins-timing-lov"
                value={timingKey}
                onChange={(e) => setTimingKey(e.target.value as InsulinTimingKey)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {(Object.keys(INSULIN_TIMING_LOV) as InsulinTimingKey[]).map((key) => (
                  <option key={key} value={key}>
                    {INSULIN_TIMING_LOV[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ins-type-lov"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                የኢንሱሊን ዓይነት (LOV)
              </label>
              <select
                id="ins-type-lov"
                value={insulinTypeAm}
                onChange={(e) => setInsulinTypeAm(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {INSULIN_TYPE_LOV.map((typeOpt) => (
                  <option key={typeOpt} value={typeOpt}>
                    {typeOpt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ins-dose-lov"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  መጠን / IU (LOV)
                </label>
                <select
                  id="ins-dose-lov"
                  value={doseUnits}
                  onChange={(e) => setDoseUnits(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  {INSULIN_DOSE_LOV.map((u) => (
                    <option key={u} value={u}>
                      {u} IU
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ins-time-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  የአላርም ሰዓት
                </label>
                <input
                  id="ins-time-input"
                  type="time"
                  value={time24}
                  onChange={(e) => setTime24(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>የመርፌ ሰዓት አክል</span>
            </button>
          </form>
        </section>

        {/* Right: Active Schedules */}
        <section
          aria-labelledby="active-schedules-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 id="active-schedules-heading" className="text-base font-semibold text-slate-900">
                የዕለት ተዕለት የመርፌ መርሃ ግብር
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                የዛሬ የተወሰዱ መርፌዎች፡{' '}
                <span className="font-mono-num font-semibold text-slate-800">
                  {todayLogs.length}
                </span>
              </p>
            </div>
          </div>

          {schedules.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              የተዋቀረ የመርፌ ሰዓት የለም። በግራ በኩል ባለው ቅጽ አዲስ ሰዓት ይጨምሩ።
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {schedules.map((item) => {
                const takenToday = todayLogs.some((l) => l.scheduleId === item.id);
                return (
                  <div
                    key={item.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-slate-900 text-sm">
                          <Clock className="w-3.5 h-3.5 text-emerald-700" />
                          {item.time24}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num font-semibold text-emerald-800">
                          {item.doseUnits} IU
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.enabled ? 'አላርም በርቷል' : 'አላርም ጠፍቷል'}</span>
                      </div>

                      <div className="text-sm font-semibold text-slate-900">
                        {item.labelAm}
                      </div>
                      <div className="text-xs text-slate-600">{item.insulinTypeAm}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLogDose(item)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          takenToday
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{takenToday ? 'ዛሬ ተወስዷል (ድጋሚ መዝግብ)' : 'አሁን ወሰድኩ'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleScheduleEnabled(item.id)}
                        className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                      >
                        {item.enabled ? 'አጥፋ' : 'አብራ'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSchedule(item.id)}
                        aria-label={`${item.labelAm} ሰርዝ`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Insulin Intake Log History */}
      <section
        aria-labelledby="insulin-log-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 id="insulin-log-heading" className="text-base font-semibold text-slate-900">
            የተወሰዱ የኢንሱሊን መርፌዎች መዝገብ
          </h3>
          <p className="text-xs text-slate-500">
            ይህ መዝገብ ከደም ስኳር ንባብዎ እና ከምግብዎ ጋር ተገናዝቦ ምክር ለመስጠት ያገለግላል
          </p>
        </div>

        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            እስካሁን የተመዘገበ የኢንሱሊን መርፌ የለም።
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-6">ቀን እና ሰዓት</th>
                  <th className="py-3 px-4">መርፌ</th>
                  <th className="py-3 px-4">ዓይነት</th>
                  <th className="py-3 px-4 text-right">መጠን</th>
                  <th className="py-3 px-6 text-right">አጥፋ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {logs.slice(0, 15).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-6 font-mono-num text-slate-600 whitespace-nowrap">
                      {formatTimeAm(log.takenAtIso)}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {log.labelAm}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{log.insulinTypeAm}</td>
                    <td className="py-3 px-4 text-right font-mono-num font-semibold text-emerald-800 whitespace-nowrap">
                      {log.doseUnits} IU
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        aria-label="መዝገብ ሰርዝ"
                        className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
