import { useState, type FormEvent } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import type { BloodSugarReading, BloodSugarTiming } from '../types';
import {
  SUGAR_NOTE_LOV,
  TIMING_LABELS,
  TIMING_SHORT_LABELS,
  classifyBloodSugar,
} from '../data/ethiopianMeals';
import BloodSugarChart from './BloodSugarChart';

interface BloodSugarTrackerProps {
  readings: BloodSugarReading[];
  onAddReading: (reading: Omit<BloodSugarReading, 'id'>) => void;
  onDeleteReading: (id: string) => void;
}

function formatDateTimeAm(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const days = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
  const dayName = days[date.getDay()] ?? '';
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, '0');
  const mins = date.getMinutes().toString().padStart(2, '0');
  return `${dayName} ${month}/${day} · ${hours}:${mins}`;
}

export default function BloodSugarTracker({
  readings,
  onAddReading,
  onDeleteReading,
}: BloodSugarTrackerProps) {
  const [valueInput, setValueInput] = useState<string>('');
  const [timing, setTiming] = useState<BloodSugarTiming>('fasting');
  const [note, setNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [timingFilter, setTimingFilter] = useState<'all' | BloodSugarTiming>('all');

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.recordedAtIso).getTime() - new Date(a.recordedAtIso).getTime()
  );

  const filteredReadings =
    timingFilter === 'all'
      ? sortedReadings
      : sortedReadings.filter((r) => r.timing === timingFilter);

  const latest = sortedReadings[0];
  const latestStatus = latest
    ? classifyBloodSugar(latest.valueMgDl, latest.timing)
    : null;

  const avg7 =
    sortedReadings.length > 0
      ? Math.round(
          sortedReadings.slice(0, 7).reduce((acc, r) => acc + r.valueMgDl, 0) /
            Math.min(7, sortedReadings.length)
        )
      : null;

  const fastingReadings = sortedReadings.filter((r) => r.timing === 'fasting');
  const avgFasting =
    fastingReadings.length > 0
      ? Math.round(
          fastingReadings.reduce((acc, r) => acc + r.valueMgDl, 0) /
            fastingReadings.length
        )
      : null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numeric = Number(valueInput);
    if (!valueInput.trim() || Number.isNaN(numeric) || numeric < 25 || numeric > 650) {
      setFormError('እባክዎ ትክክለኛ የደም ስኳር ቁጥር (ከ 25 እስከ 650 mg/dL) ያስገቡ።');
      return;
    }
    setFormError(null);
    onAddReading({
      valueMgDl: Math.round(numeric),
      timing,
      recordedAtIso: new Date().toISOString(),
      note: note.trim() || undefined,
    });
    setValueInput('');
    setNote('');
  }

  return (
    <div className="space-y-6">
      {/* Top 3 KPI Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">የቅርብ ጊዜ ንባብ</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-slate-900 font-mono-num">
              {latest ? latest.valueMgDl : '—'}
            </span>
            <span className="text-xs text-slate-500">mg/dL</span>
          </div>
          {latest && latestStatus ? (
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              {latestStatus.statusKey === 'normal' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle
                  className={`w-3.5 h-3.5 shrink-0 ${
                    latestStatus.statusKey === 'elevated'
                      ? 'text-amber-600'
                      : 'text-red-600'
                  }`}
                />
              )}
              <span
                className={
                  latestStatus.statusKey === 'normal'
                    ? 'text-emerald-700 font-medium'
                    : latestStatus.statusKey === 'elevated'
                      ? 'text-amber-700 font-medium'
                      : 'text-red-700 font-medium'
                }
              >
                {latestStatus.labelAm}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500 truncate">
                {TIMING_SHORT_LABELS[latest.timing]}
              </span>
            </div>
          ) : (
            <div className="mt-2 text-xs text-slate-500">ንባብ ገና አልተመዘገበም</div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            የቅርብ 7 ንባቦች አማካይ
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-slate-900 font-mono-num">
              {avg7 ?? '—'}
            </span>
            <span className="text-xs text-slate-500">mg/dL</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            ጠቅላላ የተመዘገቡ ንባቦች፡{' '}
            <span className="font-mono-num text-slate-700 font-medium">
              {sortedReadings.length}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            በባዶ ሆድ አማካይ (ዒላማ 80–130)
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-slate-900 font-mono-num">
              {avgFasting ?? '—'}
            </span>
            <span className="text-xs text-slate-500">mg/dL</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            በባዶ ሆድ ንባቦች፡{' '}
            <span className="font-mono-num text-slate-700 font-medium">
              {fastingReadings.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-column Entry + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Entry Form */}
        <section
          aria-labelledby="log-sugar-heading"
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6"
        >
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-emerald-700" />
            <h2 id="log-sugar-heading" className="text-base font-semibold text-slate-900">
              አዲስ የደም ስኳር መለኪያ መዝግብ
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            ከመለኪያ መሳሪያዎ ያገኙትን ቁጥር (mg/dL) እና የመለኪያ ሰዓቱን ያስገቡ።
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="glucose-value"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                የደም ስኳር መጠን (mg/dL)
              </label>
              <input
                id="glucose-value"
                type="number"
                inputMode="numeric"
                min={25}
                max={650}
                placeholder="ለምሳሌ 122"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-base font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
              />
            </div>

            <div>
              <label
                htmlFor="glucose-timing"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                የተለካበት ጊዜ
              </label>
              <select
                id="glucose-timing"
                value={timing}
                onChange={(e) => setTiming(e.target.value as BloodSugarTiming)}
                className="w-full min-h-[44px] px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
              >
                {(Object.keys(TIMING_LABELS) as BloodSugarTiming[]).map((key) => (
                  <option key={key} value={key}>
                    {TIMING_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="glucose-note-lov"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                ፈጣን ማስታወሻ ምረጥ (LOV)
              </label>
              <select
                id="glucose-note-lov"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setNote(e.target.value);
                  }
                }}
                className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 mb-2"
              >
                <option value="">ከዝርዝሩ ውስጥ ይምረጡ (አማራጭ)...</option>
                {SUGAR_NOTE_LOV.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <label
                htmlFor="glucose-note"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                ወይም በእጅ ይጻፉ
              </label>
              <input
                id="glucose-note"
                type="text"
                maxLength={120}
                placeholder="ለምሳሌ ሽሮ እና ጎመን በልቼ"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ንባቡን አስቀምጥ</span>
            </button>
          </form>

          {latestStatus && latest && (
            <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800">የቅርብ ንባብ ምክር: </span>
              {latestStatus.guidanceAm}
            </div>
          )}
        </section>

        {/* Chart */}
        <section
          aria-labelledby="sugar-chart-heading"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 id="sugar-chart-heading" className="text-base font-semibold text-slate-900">
                የደም ስኳር ታሪክ ግራፍ
              </h2>
              <p className="text-xs text-slate-500">
                የቅርብ ጊዜ 14 ንባቦች ከዒላማ ክልል ጋር
              </p>
            </div>
          </div>
          <BloodSugarChart readings={readings} />
        </section>
      </div>

      {/* History Table */}
      <section
        aria-labelledby="sugar-history-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="sugar-history-heading" className="text-base font-semibold text-slate-900">
              የተመዘገቡ የደም ስኳር ንባቦች
            </h2>
            <p className="text-xs text-slate-500">
              ሁሉም ንባቦች በመሳሪያዎ ላይ በራስ-ሰር ይቀመጣሉ
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="በጊዜ አጣራ"
          >
            <button
              type="button"
              onClick={() => setTimingFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                timingFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ሁሉም
            </button>
            {(Object.keys(TIMING_SHORT_LABELS) as BloodSugarTiming[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTimingFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timingFilter === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {TIMING_SHORT_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        {filteredReadings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            በዚህ ማጣሪያ ውስጥ የተመዘገበ ንባብ የለም።
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-6">ቀን እና ሰዓት</th>
                  <th className="py-3 px-4">የመለኪያ ጊዜ</th>
                  <th className="py-3 px-4 text-right">ንባብ (mg/dL)</th>
                  <th className="py-3 px-4">ሁኔታ</th>
                  <th className="py-3 px-4">ማስታወሻ</th>
                  <th className="py-3 px-6 text-right">አጥፋ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredReadings.map((r) => {
                  const status = classifyBloodSugar(r.valueMgDl, r.timing);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-6 text-xs text-slate-600 font-mono-num whitespace-nowrap">
                        {formatDateTimeAm(r.recordedAtIso)}
                      </td>
                      <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                        {TIMING_SHORT_LABELS[r.timing]}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 font-mono-num whitespace-nowrap">
                        {r.valueMgDl}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                          {status.statusKey === 'normal' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <AlertTriangle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                status.statusKey === 'elevated'
                                  ? 'text-amber-600'
                                  : 'text-red-600'
                              }`}
                            />
                          )}
                          <span
                            className={
                              status.statusKey === 'normal'
                                ? 'text-emerald-700'
                                : status.statusKey === 'elevated'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                            }
                          >
                            {status.labelAm}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                        {r.note || '—'}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteReading(r.id)}
                          aria-label={`${r.valueMgDl} mg/dL ንባብ ሰርዝ`}
                          className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
