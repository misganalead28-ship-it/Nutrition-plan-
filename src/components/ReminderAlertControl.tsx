import { useEffect, useMemo, useState } from 'react';
import { Bell, BellRing, Clock, Volume2 } from 'lucide-react';
import type { InsulinScheduleItem } from '../types';
import { playInsulinAlarmChime } from '../utils/alarmSound';

type ReminderSettings = {
  enabled: boolean;
  time: string;
  label: string;
  lastFired: string;
};

const STORAGE_KEY = 'firezewd_simple_reminder_v1';
const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: false,
  time: '08:00',
  label: 'የጤና እንክብካቤ ማስታወሻ',
  lastFired: '',
};

function readSettings(): ReminderSettings {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function buildTimeOptions(): string[] {
  return Array.from({ length: 96 }, (_, index) => {
    const hour = Math.floor(index / 4).toString().padStart(2, '0');
    const minute = ((index % 4) * 15).toString().padStart(2, '0');
    return `${hour}:${minute}`;
  });
}

export default function ReminderAlertControl({
  schedules,
}: {
  schedules: InsulinScheduleItem[];
}) {
  const [settings, setSettings] = useState<ReminderSettings>(readSettings);
  const [bannerVisible, setBannerVisible] = useState(false);
  const times = useMemo(buildTimeOptions, []);
  const labels = useMemo(() => {
    const fromSchedules = schedules.map((schedule) => schedule.labelAm.trim()).filter(Boolean);
    return [...new Set([
      'የጤና እንክብካቤ ማስታወሻ',
      'የደም ስኳር መለኪያ',
      'ምግብ ሰዓት',
      settings.label,
      ...fromSchedules,
    ])];
  }, [schedules, settings.label]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Keep the reminder usable if browser storage is unavailable.
    }
  }, [settings]);

  useEffect(() => {
    if (!settings.enabled) return;

    const checkReminder = () => {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (currentTime !== settings.time || settings.lastFired === today) return;

      setSettings((current) => ({ ...current, lastFired: today }));
      setBannerVisible(true);
      playInsulinAlarmChime();
    };

    checkReminder();
    const interval = window.setInterval(checkReminder, 5000);
    return () => window.clearInterval(interval);
  }, [settings.enabled, settings.lastFired, settings.time]);

  function updateSettings(updates: Partial<ReminderSettings>) {
    setSettings((current) => ({ ...current, ...updates }));
  }

  return (
    <section
      aria-labelledby="reminder-alert-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-xl bg-emerald-50 p-2.5 text-emerald-700" aria-hidden="true">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h2 id="reminder-alert-heading" className="text-base font-semibold text-slate-900">
              ማስታወሻ እና የድምፅ ማንቂያ
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              መተግበሪያው ክፍት ሲሆን በተመረጠው ሰዓት ለስላሳ የድምፅ ማንቂያ ይሰማል።
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => {
              setBannerVisible(true);
              playInsulinAlarmChime();
            }}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <Volume2 className="h-4 w-4" />ሞክር
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            aria-label="የማስታወሻ ማንቂያን አብራ ወይም አጥፋ"
            onClick={() => updateSettings({ enabled: !settings.enabled })}
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
              settings.enabled
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {settings.enabled ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            {settings.enabled ? 'ማንቂያው በርቷል' : 'ማንቂያውን አብራ'}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-emerald-700" />ሰዓት ምረጥ</span>
          <select
            aria-label="የማስታወሻ ሰዓት ምረጥ"
            value={settings.time}
            onChange={(event) => updateSettings({ time: event.target.value })}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {times.map((time) => <option key={time} value={time}>{time}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5"><Bell className="h-3.5 w-3.5 text-emerald-700" />የማስታወሻ ርዕስ ምረጥ</span>
          <select
            aria-label="የማስታወሻ ርዕስ ምረጥ"
            value={settings.label}
            onChange={(event) => updateSettings({ label: event.target.value })}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {labels.map((label) => <option key={label} value={label}>{label}</option>)}
          </select>
        </label>
      </div>

      <p className="mt-4 rounded-lg bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950">
        ስልኩ ተቆልፎ ወይም መተግበሪያው ተዘግቶ ሳለ ማንቂያው በእርግጠኝነት እንዲሰማ፣ የስልኩን አብሮ የተገነባ የClock ማንቂያ ማዘጋጀት ይመከራል።
      </p>

      {bannerVisible && (
        <div role="alert" aria-live="assertive" className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-xl items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xl">
          <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">የማስታወሻ ሰዓት ደርሷል</p>
            <p className="mt-0.5 text-sm">{settings.label} · {settings.time}</p>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            className="min-h-9 rounded-lg px-3 text-xs font-semibold text-amber-950 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            ዝጋ
          </button>
        </div>
      )}
    </section>
  );
}
