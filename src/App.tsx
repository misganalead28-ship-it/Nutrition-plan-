import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cloud,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Syringe,
  Trash2,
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
  updateInsulinScheduleInFirestore,
} from './services/firestoreService';
import type {
  BloodSugarReading,
  BloodSugarTiming,
  ChatMessage,
  DayKey,
  FastingSeasonKey,
  InsulinLog,
  InsulinScheduleItem,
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
import DailyCheckInCard from './components/DailyCheckInCard';
import BloodSugarChart from './components/BloodSugarChart';
import DayModuleView from './components/DayModuleView';
import AiAssistantPanel from './components/AiAssistantPanel';
import ReminderAlertControl from './components/ReminderAlertControl';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';

type ActiveTab = 'dashboard' | 'modules' | 'advisor';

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
      ? `ዛሬ ${dayAm} የጾም ቀን ስለሆነ 100% የጾም ምግቦችን ብቻ እንመርጣለን።`
      : `ዛሬ ${dayAm} መደበኛ ቀን ነው (ረቡዕ እና ዓርብ ሁልጊዜ 100% ጾም ናቸው)።`;

  return {
    id: 'welcome-1',
    role: 'model',
    text: `ሰላም ${PATIENT_PROFILE.nameAm}። የደም ስኳርዎን፣ የምግብ ፕላንዎን እና የኢንሱሊን አወሳሰድዎን አገናዝቤ ተግባራዊ የአማርኛ ምክር ለመስጠት ዝግጁ ነኝ።\n\n${fastingLine}`,
    timestampIso: new Date().toISOString(),
  };
}

function formatClockHHMM(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function formatEthiopianClock(date: Date): string {
  const localMinutes = date.getHours() * 60 + date.getMinutes();
  const ethiopianMinutes = (localMinutes - 6 * 60 + 24 * 60) % (24 * 60);
  const hour = Math.floor(ethiopianMinutes / 60) % 12 || 12;
  const minute = String(ethiopianMinutes % 60).padStart(2, '0');
  const period = ethiopianMinutes < 12 * 60 ? 'ጠዋት' : 'ምሽት';
  return `${hour}:${minute} ${period} (የኢትዮጵያ ሰዓት)`;
}

function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${month}/${day} · ${h}:${m}`;
}

export default function App() {
  const todayDay = getTodayDayKey();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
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
      window.localStorage.setItem(
        STORAGE_KEYS.chatMessages,
        JSON.stringify(chatMessages)
      );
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

  // Firestore real-time sync when signed in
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

  // Live clock + insulin alarm monitor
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

        if (
          (matchesTime || snoozeTriggeredNow) &&
          triggeredMinuteMap[sched.id] !== minuteKey
        ) {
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
  const isTodayFasting = isFastingDayForMode(todayDay, fastingSeasonMode);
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
  const todayMeals = getMealsForDay(todayDay, fastingSeasonMode);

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
        todayMeals,
        completedMeals,
        isFastingDay: isTodayFasting,
        dayAm: todayPlan.dayAm,
        schedules: insulinSchedules,
        todayLogs: todayInsulinLogs,
      }),
    [
      latestReading,
      todayMeals,
      completedMeals,
      isTodayFasting,
      todayPlan.dayAm,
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
      setAuthError(err instanceof Error ? err.message : 'መውጣት አልተቻለም።');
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

  function handleSaveCheckIn(params: {
    glucoseMgDl?: number;
    timing: BloodSugarTiming;
    note?: string;
    mealIdToComplete?: string;
    insulinScheduleToLog?: InsulinScheduleItem;
  }) {
    if (typeof params.glucoseMgDl === 'number') {
      const readingItem: Omit<BloodSugarReading, 'id'> = {
        valueMgDl: params.glucoseMgDl,
        timing: params.timing,
        recordedAtIso: new Date().toISOString(),
        note: params.note,
      };
      if (firebaseUser) {
        void addBloodSugarReadingToFirestore(firebaseUser.uid, readingItem);
      } else {
        setReadings((prev) => [{ ...readingItem, id: `r-${Date.now()}` }, ...prev]);
      }
    }

    if (params.mealIdToComplete) {
      if (firebaseUser) {
        void setMealCompletionInFirestore(
          firebaseUser.uid,
          params.mealIdToComplete,
          true
        );
      } else {
        setCompletedMeals((prev) => ({
          ...prev,
          [params.mealIdToComplete!]: true,
        }));
      }
    }

    if (params.insulinScheduleToLog) {
      handleLogInsulinDose(params.insulinScheduleToLog);
    }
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

  function handleSummarizeTodayAndAdvise() {
    const prompt = `ዛሬን አጠቃልልና ምክር ስጥ፡ የዛሬ (${todayPlan.dayAm}) የጾም ሁኔታዬን፣ የቅርብ ጊዜ የደም ስኳር ንባቤን፣ የዛሬ ምግቦቼን እና የኢንሱሊን አወሳሰዴን አገናዝበህ ግልጽና ተግባራዊ የአማርኛ ምክር ስጠኝ።`;
    setPendingAiPrompt(prompt);
    setActiveTab('advisor');
  }

  function handleAskAiAboutDay() {
    const prompt = `ዛሬ ${selectedDayPlan.dayAm} (${isSelectedDayFasting ? '100% ጾም' : 'መደበኛ'}) ቀን ነው። የዚህን ቀን ምግቦች ከደም ስኳር ንባቤ እና ከኢንሱሊን ሰዓቴ ጋር አገናዝበህ አጭር ምክር ስጠኝ።`;
    setPendingAiPrompt(prompt);
    setActiveTab('advisor');
  }

  function handleAddSchedule(item: Omit<InsulinScheduleItem, 'id'>) {
    if (firebaseUser) {
      void addInsulinScheduleToFirestore(firebaseUser.uid, item);
      return;
    }
    setInsulinSchedules((prev) => [...prev, { ...item, id: `ins-${Date.now()}` }]);
  }

  function handleUpdateSchedule(
    id: string,
    updates: Partial<Pick<InsulinScheduleItem, 'labelAm' | 'insulinTypeAm' | 'doseUnits' | 'time24'>>
  ) {
    if (firebaseUser) {
      void updateInsulinScheduleInFirestore(firebaseUser.uid, id, updates);
      return;
    }
    setInsulinSchedules((prev) =>
      prev.map((schedule) => schedule.id === id ? { ...schedule, ...updates } : schedule)
    );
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
    } else {
      setInsulinSchedules((prev) => prev.filter((s) => s.id !== id));
    }
    if (activeAlarmSchedule?.id === id) {
      setActiveAlarmSchedule(null);
    }
  }

  function handleLogInsulinDose(schedule: InsulinScheduleItem) {
    const payload: Omit<InsulinLog, 'id'> = {
      scheduleId: schedule.id,
      labelAm: schedule.labelAm,
      insulinTypeAm: schedule.insulinTypeAm,
      doseUnits: schedule.doseUnits,
      takenAtIso: new Date().toISOString(),
      dateKey: getTodayDateKey(),
      status: 'taken',
    };
    if (firebaseUser) {
      void addInsulinLogToFirestore(firebaseUser.uid, payload);
    } else {
      setInsulinLogs((prev) => [{ ...payload, id: `ilog-${Date.now()}` }, ...prev]);
    }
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
        labelAm: 'የመርፌ ሰዓት ማሳወቂያ',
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

  function handleJumpToCheckIn() {
    setActiveTab('dashboard');
    window.setTimeout(() => {
      document.getElementById('glucose-value')?.focus();
    }, 60);
  }

  const navItems: Array<{ key: ActiveTab; label: string }> = [
    { key: 'dashboard', label: 'ዳሽቦርድ' },
    { key: 'modules', label: 'የቀናት ሞጁል' },
    { key: 'advisor', label: 'የAI ምክር' },
  ];

  const enabledSchedulesCount = insulinSchedules.filter((s) => s.enabled).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Minimal 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-lg font-bold tracking-tight text-emerald-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            የፍሬ ጤና
          </button>

          <nav
            aria-label="ዋና ማውጫ"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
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

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleJumpToCheckIn}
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
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <BellRing className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-sm text-amber-950">
                <span className="font-bold">
                  የመርፌ ሰዓት ደርሷል ({activeAlarmSchedule.time24})፡{' '}
                </span>
                <span>
                  {activeAlarmSchedule.labelAm} —{' '}
                  <strong className="font-mono-num">
                    {activeAlarmSchedule.doseUnits} IU
                  </strong>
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12 space-y-6">
        {/* Warm Emerald-Green, Gold & White Profile Header + Single Diet Mode Toggle */}
        <section
          aria-label="የተጠቃሚ መገለጫ እና የአመጋገብ ሁኔታ"
          className="rounded-2xl overflow-hidden border border-emerald-900/15 bg-white"
        >
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white px-6 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5">
                {!heroImgFailed ? (
                  <div className="w-20 h-24 rounded-xl overflow-hidden border-2 border-amber-300/80 shrink-0 bg-emerald-900">
                    <img
                      src={CULTURAL_HEADER_IMAGE}
                      alt="የቅድስት ድንግል ማርያም እና የጌታችን ባህላዊ ስዕል"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-24 rounded-xl border border-amber-300/60 bg-emerald-900 flex items-center justify-center shrink-0">
                    <Syringe className="w-7 h-7 text-amber-200" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-xs text-amber-200 font-medium">
                    {PATIENT_PROFILE.nameAm} | {PATIENT_PROFILE.age} ዓመት |{' '}
                    {PATIENT_PROFILE.genderAm}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    የፍሬ ጤና እና የምግብ ሥርዓት አማካሪ
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100">
                    <span>ዛሬ {todayPlan.dayAm}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{formatEthiopianClock(nowDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {fastingSeasonMode
                        ? `${seasonNameAm} (ሁሉም 7 ቀናት ጾም)`
                        : 'መደበኛ ሳምንት (ረቡዕ እና ዓርብ 100% ጾም)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Single Diet Mode Toggle + Cloud Sync */}
              <div className="flex flex-col items-stretch sm:items-end gap-2.5 shrink-0">
                <div className="flex items-center justify-end">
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
                      className="min-h-[36px] px-3 py-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>በGoogle አስቀምጥ (Firebase)</span>
                    </button>
                  )}
                </div>

                <div
                  className="flex items-center gap-1 p-1 bg-emerald-950/60 border border-amber-300/30 rounded-xl"
                  role="group"
                  aria-label="የአመጋገብ ሁኔታ ምረጥ"
                >
                  <button
                    type="button"
                    onClick={() => handleChangeFastingMode(false)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !fastingSeasonMode
                        ? 'bg-white text-emerald-950 font-semibold'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    መደበኛ ሳምንት
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeFastingMode(true)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fastingSeasonMode
                        ? 'bg-amber-300 text-emerald-950 font-semibold'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    የአጽዋማት ወቅት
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
        </section>

        {/* Tab 1: Calm Smart Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Smart Dashboard Overview + Single Combined "ዛሬን አጠቃልልና ምክር ስጥ" Button */}
            <section
              aria-label="የዛሬ ጠቅላላ እይታ"
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div className="text-xs text-slate-500">የዛሬ የጾም ሁኔታ</div>
                  <div
                    className={`mt-1.5 text-lg font-semibold ${
                      isTodayFasting ? 'text-teal-700' : 'text-slate-900'
                    }`}
                  >
                    {todayPlan.dayAm} · {isTodayFasting ? '100% የጾም ምግብ' : 'መደበኛ / ፍስግ'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {fastingSeasonMode
                      ? seasonNameAm
                      : isTodayFasting
                        ? 'የረቡዕ / ዓርብ የጾም ቀን'
                        : 'ረቡዕ እና ዓርብ ጾም ናቸው'}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500">የቅርብ የደም ስኳር</div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-slate-900 font-mono-num">
                      {latestReading ? `${latestReading.valueMgDl}` : '—'}
                    </span>
                    <span className="text-xs text-slate-500">mg/dL</span>
                  </div>
                  {latestReading && latestStatus && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs">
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
                        {latestStatus.labelAm} · {TIMING_SHORT_LABELS[latestReading.timing]}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs text-slate-500">የኢንሱሊን ሁኔታ</div>
                  <div className="mt-1.5 text-lg font-semibold text-slate-900 font-mono-num">
                    {todayInsulinLogs.length} / {enabledSchedulesCount} ተወስዷል
                  </div>
                  <div className="mt-1 text-xs text-slate-500 flex items-center gap-1.5 font-mono-num">
                    <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      {nextInsulinSchedule
                        ? `ቀጣይ አላርም: ${nextInsulinSchedule.time24} (${nextInsulinSchedule.doseUnits} IU)`
                        : 'የተዋቀረ አላርም የለም'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Holistic Summary Line + Single Combined Action Button */}
              <div className="pt-5 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="text-xs font-semibold text-emerald-900">
                    {integratedGuidance.headlineAm}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {integratedGuidance.nutritionAdviceAm} {integratedGuidance.insulinAdviceAm}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSummarizeTodayAndAdvise}
                  className="min-h-[44px] px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bot className="w-4 h-4" />
                  <span>ዛሬን አጠቃልልና ምክር ስጥ</span>
                </button>
              </div>
            </section>

            <ReminderAlertControl schedules={insulinSchedules} />

            {/* Single LOV-Driven Daily Check-In Card */}
            <DailyCheckInCard
              dayAm={todayPlan.dayAm}
              todayMeals={todayMeals}
              completedMeals={completedMeals}
              schedules={insulinSchedules}
              insulinLogs={insulinLogs}
              notificationPermission={notificationPermission}
              onSaveCheckIn={handleSaveCheckIn}
              onRequestNotifications={handleRequestNotifications}
              onTestAlarm={handleTestAlarm}
              onAddSchedule={handleAddSchedule}
              onUpdateSchedule={handleUpdateSchedule}
              onToggleScheduleEnabled={handleToggleScheduleEnabled}
              onDeleteSchedule={handleDeleteSchedule}
            />

            {/* Calm Trend Chart + Recent Readings */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section
                aria-labelledby="chart-section-heading"
                className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6"
              >
                <h2
                  id="chart-section-heading"
                  className="text-base font-semibold text-slate-900 mb-1"
                >
                  የደም ስኳር ለውጥ
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  የቅርብ ጊዜ ንባቦች ከዒላማ ክልል ጋር
                </p>
                <BloodSugarChart readings={readings} />
              </section>

              <section
                aria-labelledby="recent-logs-heading"
                className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2
                    id="recent-logs-heading"
                    className="text-base font-semibold text-slate-900"
                  >
                    የቅርብ ጊዜ መዝገቦች
                  </h2>
                  <p className="text-xs text-slate-500">
                    የደም ስኳር እና የኢንሱሊን ታሪክ
                  </p>
                </div>

                <div className="divide-y divide-slate-200 max-h-[320px] overflow-y-auto">
                  {sortedReadings.slice(0, 6).map((r) => {
                    const st = classifyBloodSugar(r.valueMgDl, r.timing);
                    return (
                      <div
                        key={r.id}
                        className="px-6 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num font-semibold text-sm text-slate-900">
                              {r.valueMgDl} mg/dL
                            </span>
                            <span
                              className={
                                st.statusKey === 'normal'
                                  ? 'text-emerald-700 font-medium'
                                  : st.statusKey === 'elevated'
                                    ? 'text-amber-700 font-medium'
                                    : 'text-red-700 font-medium'
                              }
                            >
                              {st.labelAm}
                            </span>
                          </div>
                          <div className="text-slate-500 mt-0.5 truncate">
                            {TIMING_SHORT_LABELS[r.timing]} ·{' '}
                            <span className="font-mono-num">
                              {formatShortDateTime(r.recordedAtIso)}
                            </span>
                            {r.note ? ` · ${r.note}` : ''}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`${r.valueMgDl} mg/dL ሰርዝ`}
                          className="p-2 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}

                  {todayInsulinLogs.slice(0, 3).map((l) => (
                    <div
                      key={l.id}
                      className="px-6 py-3 bg-emerald-50/30 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-emerald-900">
                          ኢንሱሊን · {l.labelAm} ({l.doseUnits} IU)
                        </div>
                        <div className="text-slate-500 mt-0.5 font-mono-num">
                          {formatShortDateTime(l.takenAtIso)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteInsulinLog(l.id)}
                        aria-label="የኢንሱሊን መዝገብ ሰርዝ"
                        className="p-2 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* Tab 2: Separate Day Modules (One Day Viewed at a Time) */}
        {activeTab === 'modules' && (
          <DayModuleView
            selectedDay={selectedDay}
            todayDay={todayDay}
            onSelectDay={setSelectedDay}
            fastingSeasonMode={fastingSeasonMode}
            fastingSeasonKey={fastingSeasonKey}
            completedMeals={completedMeals}
            onToggleMealCompleted={handleToggleMealCompleted}
            onAskAiAboutDay={handleAskAiAboutDay}
          />
        )}

        {/* Tab 3: Holistic AI Advisor */}
        {activeTab === 'advisor' && (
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ለ{PATIENT_PROFILE.nameAm} የተዘጋጀ የስኳር ህመም ክትትል</span>
          <span>የሕክምና ምክርን አይተካም — የኢንሱሊን መጠን ለመቀየር ሐኪምዎን ያማክሩ</span>
        </div>
      </footer>

      {/* Minimal 3-Tab Mobile Bottom Navigation */}
      <nav
        aria-label="የሞባይል ማውጫ"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-3 h-16"
      >
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'dashboard' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>ዳሽቦርድ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modules')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'modules' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span>የቀናት ሞጁል</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('advisor')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'advisor' ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span>የAI ምክር</span>
        </button>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
