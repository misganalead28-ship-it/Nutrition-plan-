import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cloud,
  Droplets,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageSquare,
  Syringe,
  Utensils,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  addBloodSugarReadingToFirestore,
  addInsulinLogToFirestore,
  addInsulinScheduleToFirestore,
  deleteBloodSugarReadingFromFirestore,
  deleteInsulinLogFromFirestore,
  deleteInsulinScheduleFromFirestore,
  ensureUserInitializedInFirestore,
  saveUserFastingSettings,
  setMealCompletionInFirestore,
  subscribeBloodSugarReadings,
  subscribeInsulinLogs,
  subscribeInsulinSchedules,
  subscribeMealCompletions,
  subscribeUserSettings,
  toggleInsulinScheduleInFirestore,
} from './services/firestoreService';
import type {
  BloodSugarReading,
  ChatMessage,
  DayKey,
  FastingSeasonKey,
  InsulinLog,
  InsulinScheduleItem,
  MealPlanItem,
} from './types';
import {
  FASTING_SEASONS,
  PATIENT_PROFILE,
  TIMING_SHORT_LABELS,
  WEEKLY_MEAL_PLANS,
  buildIntegratedGuidance,
  classifyBloodSugar,
  createInitialInsulinLogs,
  createInitialInsulinSchedules,
  createInitialReadings,
  getMealsForDay,
  getTodayDateKey,
  getTodayDayKey,
  isFastingDayForMode,
} from './data/ethiopianMeals';
import {
  playInsulinAlarmChime,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
} from './utils/alarmSound';
import MealPlannerView from './components/MealPlannerView';
import DayModulesGrid from './components/DayModulesGrid';
import BloodSugarTracker from './components/BloodSugarTracker';
import InsulinManager from './components/InsulinManager';
import AiAssistantPanel from './components/AiAssistantPanel';

type ActiveTab = 'meals' | 'modules' | 'insulin' | 'sugar' | 'assistant';

const STORAGE_KEYS = {
  readings: 'firezewd_sugar_readings_v1',
  fastingMode: 'firezewd_fasting_season_mode_v1',
  fastingSeason: 'firezewd_fasting_season_key_v1',
  completedMeals: 'firezewd_completed_meals_v1',
  chatMessages: 'firezewd_ai_chat_v1',
  insulinSchedules: 'firezewd_insulin_schedules_v1',
  insulinLogs: 'firezewd_insulin_logs_v1',
};

const CULTURAL_HEADER_IMAGE = '/assets/aistudio/image_8d4eb2ca.png';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function createInitialChatMessage(
  dayAm: string,
  isFastingDay: boolean,
  fastingSeasonMode: boolean,
  seasonNameAm: string
): ChatMessage {
  const fastingLine = fastingSeasonMode
    ? `አሁን ${seasonNameAm} ላይ ስለሆኑ ሁሉም 7 ቀናት 100% የጾም ምግብ ናቸው።`
    : isFastingDay
      ? `ዛሬ ${dayAm} የጾም ቀን ስለሆነ 100% የጾም (ከእንስሳት ተዋጽኦ ነጻ) ምግቦችን ብቻ እንመርጣለን።`
      : `ዛሬ ${dayAm} መደበኛ ቀን ነው (ረቡዕ እና ዓርብ ሁልጊዜ 100% ጾም ናቸው)።`;

  return {
    id: 'welcome-1',
    role: 'model',
    text: `ሰላም ${PATIENT_PROFILE.nameAm}። የደም ስኳርዎን መጠን ከምግብ ፕላንዎ እና ከኢንሱሊን መርፌ ሰዓትዎ ጋር በማገናኘት ተግባራዊ የአማርኛ ምክር ለመስጠት ዝግጁ ነኝ።\n\n${fastingLine}\n\nስለ ምግብ መጠን፣ የጾም አማራጮች፣ የመርፌ ሰዓት ወይም ስለ የደም ስኳር ንባብዎ ማንኛውንም ጥያቄ መጠየቅ ይችላሉ።`,
    timestampIso: new Date().toISOString(),
  };
}

function formatClockHHMM(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export default function App() {
  const todayDay = getTodayDayKey();
  const [activeTab, setActiveTab] = useState<ActiveTab>('meals');
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayDay);
  const [nowDate, setNowDate] = useState<Date>(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  const [fastingSeasonMode, setFastingSeasonMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.fastingMode, false)
  );
  const [fastingSeasonKey, setFastingSeasonKey] = useState<FastingSeasonKey>(() =>
    readStorage<FastingSeasonKey>(STORAGE_KEYS.fastingSeason, 'hudade')
  );
  const [readings, setReadings] = useState<BloodSugarReading[]>(() =>
    readStorage<BloodSugarReading[]>(STORAGE_KEYS.readings, createInitialReadings())
  );
  const [completedMeals, setCompletedMeals] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.completedMeals, {})
  );
  const [insulinSchedules, setInsulinSchedules] = useState<InsulinScheduleItem[]>(() =>
    readStorage<InsulinScheduleItem[]>(
      STORAGE_KEYS.insulinSchedules,
      createInitialInsulinSchedules()
    )
  );
  const [insulinLogs, setInsulinLogs] = useState<InsulinLog[]>(() =>
    readStorage<InsulinLog[]>(STORAGE_KEYS.insulinLogs, createInitialInsulinLogs())
  );

  const [notificationPermission, setNotificationPermission] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  // Active alarm state
  const [activeAlarmSchedule, setActiveAlarmSchedule] =
    useState<InsulinScheduleItem | null>(null);
  const [snoozedUntilMap, setSnoozedUntilMap] = useState<Record<string, number>>({});
  const [triggeredMinuteMap, setTriggeredMinuteMap] = useState<Record<string, string>>(
    {}
  );

  const initialDayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === todayDay) ?? WEEKLY_MEAL_PLANS[0];
  const initialSeasonName =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ?? 'ዐቢይ ጾም (ሁዳዴ)';

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>(STORAGE_KEYS.chatMessages, [
      createInitialChatMessage(
        initialDayPlan.dayAm,
        isFastingDayForMode(todayDay, false),
        false,
        initialSeasonName
      ),
    ])
  );

  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.readings, JSON.stringify(readings));
    } catch {
      // Ignore storage errors
    }
  }, [readings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.fastingMode,
        JSON.stringify(fastingSeasonMode)
      );
    } catch {
      // Ignore storage errors
    }
  }, [fastingSeasonMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.fastingSeason,
        JSON.stringify(fastingSeasonKey)
      );
    } catch {
      // Ignore storage errors
    }
  }, [fastingSeasonKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.completedMeals,
        JSON.stringify(completedMeals)
      );
    } catch {
      // Ignore storage errors
    }
  }, [completedMeals]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.insulinSchedules,
        JSON.stringify(insulinSchedules)
      );
    } catch {
      // Ignore storage errors
    }
  }, [insulinSchedules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.insulinLogs,
        JSON.stringify(insulinLogs)
      );
    } catch {
      // Ignore storage errors
    }
  }, [insulinLogs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.chatMessages, JSON.stringify(chatMessages));
    } catch {
      // Ignore storage errors
    }
  }, [chatMessages]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Firestore real-time listeners (only when auth is ready & user is authenticated)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let cancelled = false;
    const unsubs: Array<() => void> = [];

    const initAndSubscribe = async () => {
      try {
        const settings = await ensureUserInitializedInFirestore({
          uid: firebaseUser.uid,
          fastingSeasonMode,
          fastingSeasonKey,
        });
        if (cancelled) return;
        setFastingSeasonMode(settings.fastingSeasonMode);
        setFastingSeasonKey(settings.fastingSeasonKey);

        unsubs.push(
          subscribeUserSettings(firebaseUser.uid, (next) => {
            setFastingSeasonMode(next.fastingSeasonMode);
            setFastingSeasonKey(next.fastingSeasonKey);
          }),
          subscribeBloodSugarReadings(firebaseUser.uid, (items) => {
            setReadings(items);
          }),
          subscribeInsulinSchedules(firebaseUser.uid, (items) => {
            setInsulinSchedules(items);
          }),
          subscribeInsulinLogs(firebaseUser.uid, (items) => {
            setInsulinLogs(items);
          }),
          subscribeMealCompletions(firebaseUser.uid, (map) => {
            setCompletedMeals(map);
          })
        );
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof Error
              ? err.message
              : 'ከFirebase Firestore ጋር በመገናኘት ላይ ስህተት ተፈጥሯል።'
          );
        }
      }
    };

    void initAndSubscribe();

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid]);

  // Live clock + insulin alarm monitor every 10 seconds
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      setNowDate(now);
      const currentHHMM = formatClockHHMM(now);
      const todayKey = getTodayDateKey();
      const nowMs = now.getTime();

      for (const sched of insulinSchedules) {
        if (!sched.enabled) continue;

        const alreadyTakenToday = insulinLogs.some(
          (l) =>
            l.dateKey === todayKey &&
            l.scheduleId === sched.id &&
            l.status === 'taken'
        );
        if (alreadyTakenToday) continue;

        const snoozeUntil = snoozedUntilMap[sched.id] ?? 0;
        if (snoozeUntil > nowMs) continue;

        const snoozeTriggeredNow =
          snoozeUntil > 0 && nowMs >= snoozeUntil && nowMs - snoozeUntil < 60000;
        const minuteKey = `${todayKey}_${currentHHMM}`;
        const matchesTime = sched.time24 === currentHHMM;

        if ((matchesTime || snoozeTriggeredNow) && triggeredMinuteMap[sched.id] !== minuteKey) {
          setTriggeredMinuteMap((prev) => ({ ...prev, [sched.id]: minuteKey }));
          setActiveAlarmSchedule(sched);
          playInsulinAlarmChime();
          sendBrowserNotification(
            'የኢንሱሊን መርፌ ሰዓት ደርሷል',
            `${PATIENT_PROFILE.nameAm} — ${sched.labelAm} (${sched.doseUnits} IU)`
          );
          if (snoozeTriggeredNow) {
            setSnoozedUntilMap((prev) => {
              const copy = { ...prev };
              delete copy[sched.id];
              return copy;
            });
          }
          break;
        }
      }
    };

    checkAlarms();
    const timer = window.setInterval(checkAlarms, 10000);
    return () => window.clearInterval(timer);
  }, [insulinSchedules, insulinLogs, snoozedUntilMap, triggeredMinuteMap]);

  const selectedDayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === selectedDay) ?? WEEKLY_MEAL_PLANS[0];
  const todayPlan =
    WEEKLY_MEAL_PLANS.find((d) => d.dayKey === todayDay) ?? WEEKLY_MEAL_PLANS[0];
  const isSelectedDayFasting = isFastingDayForMode(selectedDay, fastingSeasonMode);
  const seasonNameAm =
    FASTING_SEASONS.find((s) => s.key === fastingSeasonKey)?.nameAm ??
    'ዐቢይ ጾም (ሁዳዴ)';

  const sortedReadings = useMemo(
    () =>
      [...readings].sort(
        (a, b) =>
          new Date(b.recordedAtIso).getTime() - new Date(a.recordedAtIso).getTime()
      ),
    [readings]
  );

  const latestReading = sortedReadings[0];
  const latestStatus = latestReading
    ? classifyBloodSugar(latestReading.valueMgDl, latestReading.timing)
    : null;

  const selectedDayMeals = getMealsForDay(selectedDay, fastingSeasonMode);
  const completedTodayCount = selectedDayMeals.filter(
    (m) => completedMeals[m.id]
  ).length;

  const todayDateKey = getTodayDateKey();
  const todayInsulinLogs = useMemo(
    () =>
      insulinLogs.filter((l) => l.dateKey === todayDateKey && l.status === 'taken'),
    [insulinLogs, todayDateKey]
  );

  const nextInsulinSchedule = useMemo(() => {
    const enabled = [...insulinSchedules]
      .filter((s) => s.enabled)
      .sort((a, b) => a.time24.localeCompare(b.time24));

    const currentHHMM = formatClockHHMM(nowDate);
    const pendingUpcoming = enabled.find(
      (s) =>
        s.time24 >= currentHHMM &&
        !todayInsulinLogs.some((l) => l.scheduleId === s.id)
    );
    if (pendingUpcoming) return pendingUpcoming;

    const anyPending = enabled.find(
      (s) => !todayInsulinLogs.some((l) => l.scheduleId === s.id)
    );
    return anyPending ?? enabled[0] ?? null;
  }, [insulinSchedules, todayInsulinLogs, nowDate]);

  const integratedGuidance = useMemo(
    () =>
      buildIntegratedGuidance({
        latestReading,
        todayMeals: selectedDayMeals,
        completedMeals,
        isFastingDay: isSelectedDayFasting,
        dayAm: selectedDayPlan.dayAm,
        schedules: insulinSchedules,
        todayLogs: todayInsulinLogs,
      }),
    [
      latestReading,
      selectedDayMeals,
      completedMeals,
      isSelectedDayFasting,
      selectedDayPlan.dayAm,
      insulinSchedules,
      todayInsulinLogs,
    ]
  );

  async function handleGoogleSignIn() {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `በGoogle መግባት አልተቻለም: ${err.message}`
          : 'በGoogle መግባት አልተቻለም።'
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'መውጣት አልተቻለም።'
      );
    } finally {
      setAuthBusy(false);
    }
  }

  function handleChangeFastingMode(nextMode: boolean) {
    setFastingSeasonMode(nextMode);
    if (firebaseUser) {
      void saveUserFastingSettings(firebaseUser.uid, nextMode, fastingSeasonKey);
    }
  }

  function handleChangeFastingSeason(nextKey: FastingSeasonKey) {
    setFastingSeasonKey(nextKey);
    if (firebaseUser) {
      void saveUserFastingSettings(firebaseUser.uid, fastingSeasonMode, nextKey);
    }
  }

  function handleAddReading(newItem: Omit<BloodSugarReading, 'id'>) {
    if (firebaseUser) {
      void addBloodSugarReadingToFirestore(firebaseUser.uid, newItem);
      return;
    }
    const reading: BloodSugarReading = {
      ...newItem,
      id: `r-${Date.now()}`,
    };
    setReadings((prev) => [reading, ...prev]);
  }

  function handleDeleteReading(id: string) {
    if (firebaseUser) {
      void deleteBloodSugarReadingFromFirestore(firebaseUser.uid, id);
      return;
    }
    setReadings((prev) => prev.filter((r) => r.id !== id));
  }

  function handleToggleMealCompleted(mealId: string) {
    const nextState = !completedMeals[mealId];
    if (firebaseUser) {
      void setMealCompletionInFirestore(firebaseUser.uid, mealId, nextState);
      return;
    }
    setCompletedMeals((prev) => ({
      ...prev,
      [mealId]: nextState,
    }));
  }

  function handleAskAiAboutMeal(meal: MealPlanItem) {
    const prompt = `ዛሬ ${selectedDayPlan.dayAm} ለ${meal.slotAm} "${meal.titleAm}" (${meal.portionAm}) ለመብላት አስቤያለሁ። ከደም ስኳሬ እና ከኢንሱሊን መርፌ ሰዓቴ ጋር አገናዝበህ ምን ትመክረኛለህ?`;
    setPendingAiPrompt(prompt);
    setActiveTab('assistant');
  }

  function handleAskAiIntegrated() {
    const prompt = `የቅርብ ጊዜ የደም ስኳር ንባቤን፣ የዛሬ (${selectedDayPlan.dayAm}) ምግቦቼን እና የኢንሱሊን አወሳሰዴን አገናዝበህ ቀጣይ ምን ማድረግ እንዳለብኝ አጭር እና ግልጽ ምክር ስጠኝ።`;
    setPendingAiPrompt(prompt);
    setActiveTab('assistant');
  }

  function handleAddSchedule(item: Omit<InsulinScheduleItem, 'id'>) {
    if (firebaseUser) {
      void addInsulinScheduleToFirestore(firebaseUser.uid, item);
      return;
    }
    const newSched: InsulinScheduleItem = {
      ...item,
      id: `ins-${Date.now()}`,
    };
    setInsulinSchedules((prev) => [...prev, newSched]);
  }

  function handleToggleScheduleEnabled(id: string) {
    const current = insulinSchedules.find((s) => s.id === id);
    if (firebaseUser && current) {
      void toggleInsulinScheduleInFirestore(firebaseUser.uid, id, !current.enabled);
      return;
    }
    setInsulinSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  }

  function handleDeleteSchedule(id: string) {
    if (firebaseUser) {
      void deleteInsulinScheduleFromFirestore(firebaseUser.uid, id);
      if (activeAlarmSchedule?.id === id) {
        setActiveAlarmSchedule(null);
      }
      return;
    }
    setInsulinSchedules((prev) => prev.filter((s) => s.id !== id));
    if (activeAlarmSchedule?.id === id) {
      setActiveAlarmSchedule(null);
    }
  }

  function handleLogInsulinDose(schedule: InsulinScheduleItem) {
    const newLogPayload: Omit<InsulinLog, 'id'> = {
      scheduleId: schedule.id,
      labelAm: schedule.labelAm,
      insulinTypeAm: schedule.insulinTypeAm,
      doseUnits: schedule.doseUnits,
      takenAtIso: new Date().toISOString(),
      dateKey: getTodayDateKey(),
      status: 'taken',
    };
    if (firebaseUser) {
      void addInsulinLogToFirestore(firebaseUser.uid, newLogPayload);
      if (activeAlarmSchedule?.id === schedule.id) {
        setActiveAlarmSchedule(null);
      }
      return;
    }
    const newLog: InsulinLog = {
      ...newLogPayload,
      id: `ilog-${Date.now()}`,
    };
    setInsulinLogs((prev) => [newLog, ...prev]);
    if (activeAlarmSchedule?.id === schedule.id) {
      setActiveAlarmSchedule(null);
    }
  }

  function handleDeleteInsulinLog(id: string) {
    if (firebaseUser) {
      void deleteInsulinLogFromFirestore(firebaseUser.uid, id);
      return;
    }
    setInsulinLogs((prev) => prev.filter((l) => l.id !== id));
  }

  function handleSnoozeAlarm(schedule: InsulinScheduleItem) {
    setSnoozedUntilMap((prev) => ({
      ...prev,
      [schedule.id]: Date.now() + 10 * 60 * 1000,
    }));
    setActiveAlarmSchedule(null);
  }

  function handleTestAlarm() {
    playInsulinAlarmChime();
    const target =
      nextInsulinSchedule ??
      insulinSchedules[0] ?? {
        id: 'test-ins',
        labelAm: 'የመርፌ ሰዓት ማሳወቂያ ሙከራ',
        insulinTypeAm: 'Mixtard 70/30 (ድብልቅ ኢንሱሊን)',
        doseUnits: 10,
        time24: formatClockHHMM(new Date()),
        timingKey: 'before_dinner' as const,
        enabled: true,
      };
    setActiveAlarmSchedule(target);
    sendBrowserNotification(
      'የኢንሱሊን መርፌ ሰዓት ደርሷል',
      `${PATIENT_PROFILE.nameAm} — ${target.labelAm} (${target.doseUnits} IU)`
    );
  }

  async function handleRequestNotifications() {
    const perm = await requestBrowserNotificationPermission();
    setNotificationPermission(perm);
  }

  function handleAddChatMessage(msg: ChatMessage) {
    setChatMessages((prev) => [...prev, msg]);
  }

  function handleResetChat() {
    setChatMessages([
      createInitialChatMessage(
        selectedDayPlan.dayAm,
        isSelectedDayFasting,
        fastingSeasonMode,
        seasonNameAm
      ),
    ]);
  }

  function handleJumpToSugarLog() {
    setActiveTab('sugar');
    window.setTimeout(() => {
      document.getElementById('glucose-value')?.focus();
    }, 50);
  }

  const navItems: Array<{ key: ActiveTab; label: string }> = [
    { key: 'meals', label: 'ዛሬ እና ምግብ' },
    { key: 'modules', label: 'የ7 ቀን ሞጁሎች' },
    { key: 'insulin', label: 'የመርፌ አላርም' },
    { key: 'sugar', label: 'የደም ስኳር' },
    { key: 'assistant', label: 'AI ረዳት' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Zone 1 (1-line brand), Zone 2 (5 single-line nav links), Zone 3 (1 primary CTA) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('meals')}
            className="text-lg font-bold tracking-tight text-emerald-950 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            ፍሬዘውድ ጤና
          </button>

          <nav
            aria-label="ዋና ማውጫ"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-emerald-700 text-emerald-800 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleJumpToSugarLog}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ስኳር መዝግብ
            </button>
          </div>
        </div>
      </header>

      {/* Active Insulin Alarm Banner */}
      {activeAlarmSchedule && (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-amber-50 border-b border-amber-300"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <BellRing className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-sm text-amber-950">
                <span className="font-bold">የመርፌ ሰዓት ደርሷል ({activeAlarmSchedule.time24})፡ </span>
                <span>
                  {activeAlarmSchedule.labelAm} —{' '}
                  <strong className="font-mono-num">
                    {activeAlarmSchedule.doseUnits} IU
                  </strong>{' '}
                  ({activeAlarmSchedule.insulinTypeAm})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleLogInsulinDose(activeAlarmSchedule)}
                className="min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                መርፌውን ወስጃለሁ (መዝግብ)
              </button>
              <button
                type="button"
                onClick={() => handleSnoozeAlarm(activeAlarmSchedule)}
                className="min-h-[40px] px-3.5 py-2 bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                ከ10 ደቂቃ በኋላ አስታውሰኝ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12 space-y-6">
        {/* Attractive Cultural Hero Header + Fasting Season Controls */}
        <section
          aria-label="የተጠቃሚ መገለጫ እና የጾም ሁኔታ"
          className="rounded-2xl overflow-hidden border border-slate-200 bg-white"
        >
          {/* Upper Cultural Header Band */}
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5">
                {!heroImgFailed ? (
                  <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden border-2 border-amber-300/70 shrink-0 bg-emerald-900">
                    <img
                      src={CULTURAL_HEADER_IMAGE}
                      alt="የቅድስት ድንግል ማርያም እና የጌታችን ባህላዊ የኢትዮጵያ ስዕል"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl border border-amber-300/60 bg-emerald-900 flex items-center justify-center shrink-0">
                    <Syringe className="w-7 h-7 text-amber-200" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/90">
                    <span>የግል የስኳር ህመም እና የአመጋገብ ክትትል</span>
                    <span aria-hidden="true">·</span>
                    <span>{PATIENT_PROFILE.age} ዓመት</span>
                    <span aria-hidden="true">·</span>
                    <span>{PATIENT_PROFILE.genderAm}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      ዛሬ {todayPlan.dayAm} · {formatClockHHMM(nowDate)}
                    </span>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    ሰላም {PATIENT_PROFILE.nameAm} ({PATIENT_PROFILE.nameEn})
                  </h1>

                  <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
                    {fastingSeasonMode
                      ? `${seasonNameAm} ነቅቷል — ሰኞ እስከ እሑድ ሁሉም 7 ቀናት 100% የጾም (ከእንስሳት ተዋጽኦ ነጻ) ምግቦች ናቸው።`
                      : 'መደበኛ ሳምንት — ረቡዕ እና ዓርብ 100% የጾም ምግቦች ሲሆኑ የመርፌ ሰዓትዎ በአላርም ይታወሳል።'}
                  </p>
                </div>
              </div>

              {/* Fasting Season Mode Selector + Firebase Cloud Sync */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {firebaseUser ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-100">
                      <Cloud className="w-3.5 h-3.5 text-amber-300" />
                      <span>Firebase ተገናኝቷል</span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void handleSignOut()}
                        className="inline-flex items-center gap-1 text-white hover:underline cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>ውጣ</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={authBusy || !authReady}
                      onClick={() => void handleGoogleSignIn()}
                      className="min-h-[38px] px-3.5 py-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>በGoogle ይግቡ (Firebase ማመሳሰል)</span>
                    </button>
                  )}
                </div>

                <div
                  className="flex items-center gap-1 p-1 bg-emerald-950/60 border border-white/15 rounded-lg"
                  role="group"
                  aria-label="የሳምንቱ የጾም ሁኔታ"
                >
                  <button
                    type="button"
                    onClick={() => handleChangeFastingMode(false)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !fastingSeasonMode
                        ? 'bg-white text-emerald-950'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    መደበኛ ሳምንት (ረቡዕ/ዓርብ ጾም)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeFastingMode(true)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fastingSeasonMode
                        ? 'bg-amber-300 text-emerald-950 font-semibold'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    የአጽዋማት ወቅት (7 ቀን ጾም)
                  </button>
                </div>

                {fastingSeasonMode && (
                  <select
                    aria-label="የጾም ወቅት ምረጥ (LOV)"
                    value={fastingSeasonKey}
                    onChange={(e) =>
                      handleChangeFastingSeason(e.target.value as FastingSeasonKey)
                    }
                    className="min-h-[40px] px-3 py-2 bg-white text-slate-900 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-300"
                  >
                    {FASTING_SEASONS.map((season) => (
                      <option key={season.key} value={season.key}>
                        {season.nameAm}
                      </option>
                    ))}
                  </select>
                )}

                {authError && (
                  <div className="text-xs text-amber-200 max-w-xs text-right">
                    {authError}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Quick Status Strip */}
          <div className="px-5 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 border-b border-slate-200 bg-white">
            <div>
              <div className="text-xs text-slate-500">የተመረጠው ቀን ሞጁል</div>
              <div className="mt-1 text-sm sm:text-base font-semibold text-slate-900">
                {selectedDayPlan.dayAm}
                {selectedDay === todayDay ? ' (ዛሬ)' : ''} ·{' '}
                <span
                  className={
                    isSelectedDayFasting ? 'text-teal-700' : 'text-slate-700'
                  }
                >
                  {isSelectedDayFasting ? '100% ጾም' : 'ፍስግ'}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">የቅርብ የደም ስኳር</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-sm sm:text-base font-semibold text-slate-900 font-mono-num">
                  {latestReading ? `${latestReading.valueMgDl} mg/dL` : '—'}
                </span>
                {latestReading && latestStatus && (
                  <span
                    className={`text-xs font-medium ${
                      latestStatus.statusKey === 'normal'
                        ? 'text-emerald-700'
                        : latestStatus.statusKey === 'elevated'
                          ? 'text-amber-700'
                          : 'text-red-700'
                    }`}
                  >
                    {TIMING_SHORT_LABELS[latestReading.timing]}
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">ቀጣይ የመርፌ ሰዓት</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-sm sm:text-base font-semibold text-slate-900 font-mono-num flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  {nextInsulinSchedule
                    ? `${nextInsulinSchedule.time24} (${nextInsulinSchedule.doseUnits} IU)`
                    : 'የለም'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('insulin')}
                  className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  አስተካክል
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">የዛሬ ምግቦች እና መርፌ</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-sm sm:text-base font-semibold text-slate-900 font-mono-num">
                  ምግብ {completedTodayCount}/{selectedDayMeals.length} · መርፌ{' '}
                  {todayInsulinLogs.length}/{insulinSchedules.filter((s) => s.enabled).length}
                </span>
              </div>
            </div>
          </div>

          {/* Integrated Guidance Connecting Blood Sugar + Nutrition Plan + Insulin */}
          <div className="px-5 sm:px-6 py-4 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {integratedGuidance.level === 'good' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 ${
                      integratedGuidance.level === 'alert'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                  />
                )}
                <span
                  className={
                    integratedGuidance.level === 'good'
                      ? 'text-emerald-900'
                      : integratedGuidance.level === 'alert'
                        ? 'text-red-800'
                        : 'text-amber-900'
                  }
                >
                  {integratedGuidance.headlineAm}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">አመጋገብ፡ </strong>
                {integratedGuidance.nutritionAdviceAm}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">ኢንሱሊን፡ </strong>
                {integratedGuidance.insulinAdviceAm}
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleAskAiIntegrated}
                className="min-h-[40px] px-4 py-2 bg-white border border-slate-300 hover:border-emerald-700 hover:text-emerald-900 text-slate-800 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Bot className="w-4 h-4 text-emerald-700" />
                <span>ከAI የተቀናጀ ምክር ጠይቅ</span>
              </button>
            </div>
          </div>
        </section>

        {/* Active View */}
        {activeTab === 'meals' && (
          <MealPlannerView
            selectedDay={selectedDay}
            todayDay={todayDay}
            onSelectDay={setSelectedDay}
            fastingSeasonMode={fastingSeasonMode}
            fastingSeasonKey={fastingSeasonKey}
            completedMeals={completedMeals}
            onToggleMealCompleted={handleToggleMealCompleted}
            onAskAiAboutMeal={handleAskAiAboutMeal}
          />
        )}

        {activeTab === 'modules' && (
          <DayModulesGrid
            todayDay={todayDay}
            selectedDay={selectedDay}
            fastingSeasonMode={fastingSeasonMode}
            fastingSeasonKey={fastingSeasonKey}
            completedMeals={completedMeals}
            onToggleMealCompleted={handleToggleMealCompleted}
            onOpenDayModule={(day) => {
              setSelectedDay(day);
              setActiveTab('meals');
            }}
          />
        )}

        {activeTab === 'insulin' && (
          <InsulinManager
            schedules={insulinSchedules}
            logs={insulinLogs}
            notificationPermission={notificationPermission}
            onRequestNotifications={handleRequestNotifications}
            onTestAlarm={handleTestAlarm}
            onAddSchedule={handleAddSchedule}
            onToggleScheduleEnabled={handleToggleScheduleEnabled}
            onDeleteSchedule={handleDeleteSchedule}
            onLogDose={handleLogInsulinDose}
            onDeleteLog={handleDeleteInsulinLog}
          />
        )}

        {activeTab === 'sugar' && (
          <BloodSugarTracker
            readings={readings}
            onAddReading={handleAddReading}
            onDeleteReading={handleDeleteReading}
          />
        )}

        {activeTab === 'assistant' && (
          <AiAssistantPanel
            selectedDay={selectedDay}
            todayDay={todayDay}
            fastingSeasonMode={fastingSeasonMode}
            fastingSeasonKey={fastingSeasonKey}
            readings={readings}
            insulinSchedules={insulinSchedules}
            insulinLogs={insulinLogs}
            messages={chatMessages}
            onAddMessage={handleAddChatMessage}
            onResetChat={handleResetChat}
            pendingPrompt={pendingAiPrompt}
            onClearPendingPrompt={() => setPendingAiPrompt(null)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            ለ{PATIENT_PROFILE.nameAm} የተዘጋጀ የስኳር ህመም አመጋገብ፣ የመርፌ አላርም እና የደም ስኳር ክትትል መተግበሪያ
          </span>
          <span>
            የሕክምና ምክርን አይተካም — የኢንሱሊን መጠን ለመቀየር ሁልጊዜ ሐኪምዎን ያማክሩ
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="የሞባይል ማውጫ"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-16"
      >
        <button
          type="button"
          onClick={() => setActiveTab('meals')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
            activeTab === 'meals' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <Utensils className="w-5 h-5" />
          <span className="truncate max-w-full px-1">ምግብ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modules')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
            activeTab === 'modules' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="truncate max-w-full px-1">ሞጁሎች</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('insulin')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
            activeTab === 'insulin' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span className="truncate max-w-full px-1">መርፌ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sugar')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
            activeTab === 'sugar' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <Droplets className="w-5 h-5" />
          <span className="truncate max-w-full px-1">ስኳር</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('assistant')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
            activeTab === 'assistant' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="truncate max-w-full px-1">AI</span>
        </button>
      </nav>
    </div>
  );
}
