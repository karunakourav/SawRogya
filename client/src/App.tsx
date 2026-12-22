import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { BellRing, Globe, LogIn, LogOut, Sun, User, Vibrate, WifiOff, X } from 'lucide-react';
import {
  CURATED_VIDEOS,
  INITIAL_NOTES,
  INITIAL_SCHEDULE,
  INITIAL_WEEKLY_DATA,
  calculateHealthScore,
} from './data/wellnessData';
import {
  AppSection,
  AuthUser,
  ChatMessage,
  InteractionEntry,
  LanguageMode,
  NoteItem,
  ScheduledExercise,
  SleepLog,
  UserProfile,
  VideoItem,
  WatchMetrics,
  WaterAlarmConfig,
  WeeklyDayStat,
  WeeklyInsightReport,
  WorkoutLog,
} from './types';
import { LoginView } from './components/LoginView';
import { TopBar } from './components/TopBar';
import { MobileNavBar } from './components/MobileNavBar';
import { WebsiteOverview } from './components/WebsiteOverview';
import { DashboardView } from './components/DashboardView';
import { AICoachView } from './components/AICoachView';
import { WorkoutsTimerView } from './components/WorkoutsTimerView';
import { DietWaterSleepView } from './components/DietWaterSleepView';
import { NotesColumn } from './components/NotesColumn';
import { ProfileView } from './components/ProfileView';
import { HitaishiPopup } from './components/HitaishiPopup';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { googleSignIn, googleSignOut, initDriveAuth } from './lib/googleDrive';
const API_URL = import.meta.env.VITE_API_URL || '';


interface UserWellnessState {
  profile: UserProfile;
  aiScoreOverride: number | null;
  messages: ChatMessage[];
  interactions: InteractionEntry[];
  videos: VideoItem[];
  schedule: ScheduledExercise[];
  workoutLogs: WorkoutLog[];
  rewardPoints: number;
  water: WaterAlarmConfig;
  sleepLogs: SleepLog[];
  weeklyData: WeeklyDayStat[];
  weeklyInsights: WeeklyInsightReport | null;
  notes: NoteItem[];
  watch: WatchMetrics;
}

function createWelcomeMessage(lang: LanguageMode, name?: string): ChatMessage {
  const firstName = name ? name.trim().split(/\s+/)[0] : '';
  const userName = firstName ? ` ${firstName}` : '';
  if (lang === 'hi') {
    return {
      id: 'msg-welcome',
      role: 'assistant',
      content: `नमस्ते${userName}! मैं हितैषी (Hitaishi) हूँ, आपकी SwaRogya AI स्वास्थ्य साथी। आपका व्यक्तिगत हेल्थ स्कोर निकालने और सही योजना बनाने के लिए कृपया अपनी उम्र (Age), वजन (Weight kg), जेंडर (Gender) और स्वास्थ्य लक्ष्य (Health Goal) बताएं।`,
      timestamp: 'Just now',
    };
  }
  if (lang === 'hinglish') {
    return {
      id: 'msg-welcome',
      role: 'assistant',
      content: `Namaste${userName}! Main Hitaishi hoon, aapki SwaRogya AI wellness coach. Aapka personalized Health Score aur daily plan banane ke liye please apni Age, Weight (kg), Gender aur Health Goal batayein — upar intake bar mein ya yahin chat mein!`,
      timestamp: 'Just now',
    };
  }
  return {
    id: 'msg-welcome',
    role: 'assistant',
    content: `Namaste${userName}! I am Hitaishi, your SwaRogya AI wellness coach. Before I calculate your personalized Health Score and daily plan, please share your Age, Weight (kg), Gender, and current Health Goal — either in the quick intake bar or right here in chat.`,
    timestamp: 'Just now',
  };
}

function safeParseJsonResponse(rawText: string): Record<string, unknown> {
  if (!rawText) return {};
  try {
    const parsed = JSON.parse(rawText);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function normalizeGender(val: unknown): UserProfile['gender'] | undefined {
  if (typeof val !== 'string') return undefined;
  const lower = val.trim().toLowerCase();
  if (lower.includes('female') || lower.includes('woman') || lower.includes('महिला') || lower === 'f') {
    return 'Female';
  }
  if (lower.includes('male') || lower.includes('man') || lower.includes('पुरुष') || lower === 'm') {
    return 'Male';
  }
  if (lower.includes('non') || lower.includes('other') || lower.includes('अन्य')) {
    return 'Non-binary';
  }
  return undefined;
}

function normalizeGoal(val: unknown): UserProfile['goal'] | undefined {
  if (typeof val !== 'string') return undefined;
  const lower = val.trim().toLowerCase();
  if (lower.includes('weight') || lower.includes('fat') || lower.includes('वजन')) return 'Weight Loss';
  if (lower.includes('muscle') || lower.includes('strength') || lower.includes('gym')) return 'Muscle & Strength';
  if (lower.includes('yoga') || lower.includes('flex') || lower.includes('योग')) return 'Yoga & Flexibility';
  if (lower.includes('sleep') || lower.includes('energy') || lower.includes('नींद')) return 'Energy & Sleep';
  if (lower.includes('holistic') || lower.includes('balance') || lower.includes('wellness')) return 'Holistic Balance';
  return undefined;
}

function createDefaultState(user?: AuthUser | null, lang: LanguageMode = 'en'): UserWellnessState {
  return {
    profile: {
      name: user?.name ?? '',
      age: null,
      weightKg: null,
      gender: '',
      goal: '',
      wakeUpTime: '06:30',
      bedTime: '22:30',
    },
    aiScoreOverride: null,
    messages: [createWelcomeMessage(lang, user?.name)],
    interactions: [],
    videos: CURATED_VIDEOS,
    schedule: INITIAL_SCHEDULE,
    workoutLogs: [],
    rewardPoints: 4,
    water: {
      enabled: true,
      intervalMinutes: 45,
      dailyGoalMl: 2500,
      consumedMl: 1250,
      lastDrinkAt: '09:30 AM',
      nextAlarmAt: Date.now() + 45 * 60 * 1000,
    },
    sleepLogs: [{ date: 'Today', hours: 7.5, quality: 'Restful' }],
    weeklyData: INITIAL_WEEKLY_DATA,
    weeklyInsights: null,
    notes: INITIAL_NOTES,
    watch: {
      connected: true,
      deviceName: 'Noise ColorFit',
      autoSync: true,
      connectionType: 'Auto-Sync Cloud',
      heartRateBpm: 72,
      steps: 7890,
      stepsGoal: 9000,
      caloriesBurned: 340,
      spo2: 98,
      lastSyncedAt: 'Live',
    },
  };
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.48);
    });
  } catch {
    // Ignore audio context block before user gesture
  }
}

export default function App() {
  // Server-verified Bearer token held strictly in JS memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [showLoginPage, setShowLoginPage] = useState(false);

  const [language, setLanguage] = useState<LanguageMode>('en');
  const [state, setState] = useState<UserWellnessState>(() => createDefaultState(null, 'en'));
  const [hasLoadedServerState, setHasLoadedServerState] = useState(false);

  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    const isStandalone =
      typeof window !== 'undefined' &&
      window.matchMedia('(display-mode: standalone)').matches;
    return isStandalone ? 'dashboard' : 'overview';
  });

  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [alertBanner, setAlertBanner] = useState<{ title: string; detail: string } | null>(null);

  // Google Drive Auth state (access token held strictly in memory inside lib/googleDrive.ts)
  const [driveUser, setDriveUser] = useState<FirebaseUser | null>(null);
  const [needsDriveAuth, setNeedsDriveAuth] = useState(true);
  const [isSigningInDrive, setIsSigningInDrive] = useState(false);

  const isOnline = useOnlineStatus();
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user) => {
        setDriveUser(user);
        setNeedsDriveAuth(false);
      },
      () => {
        setDriveUser(null);
        setNeedsDriveAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Sync untouched welcome message with active language
  useEffect(() => {
    setState((prev) => {
      if (prev.messages.length === 1 && prev.messages[0].id === 'msg-welcome') {
        return {
          ...prev,
          messages: [createWelcomeMessage(language, prev.profile.name || authUser?.name)],
        };
      }
      return prev;
    });
  }, [language, authUser?.name]);

  const handleAuthSuccess = async (token: string, user: AuthUser) => {
    setAuthToken(token);
    setAuthUser(user);
    setShowLoginPage(false);
    setHasLoadedServerState(false);

    try {
      const res = await fetch(`/api/user/state`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.state && typeof data.state === 'object') {
          const fallback = createDefaultState(user, language);
          setState({
            ...fallback,
            ...data.state,
            profile: {
              ...fallback.profile,
              ...(data.state.profile ?? {}),
              name: data.state.profile?.name || user.name,
            },
          });
        } else {
          setState(createDefaultState(user, language));
        }
      } else {
        setState(createDefaultState(user, language));
      }
    } catch {
      setState(createDefaultState(user, language));
    } finally {
      setHasLoadedServerState(true);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAuthUser(null);
    setHasLoadedServerState(false);
    setChatError(null);
    setInsightsError(null);
    setAlertBanner(null);
    setDriveUser(null);
    setNeedsDriveAuth(true);
    googleSignOut().catch(() => {});
    setState(createDefaultState(null, language));
    setActiveSection('overview');
  };

  const handleConnectDrive = async (): Promise<boolean> => {
    setIsSigningInDrive(true);
    try {
      const { user } = await googleSignIn();
      setDriveUser(user);
      setNeedsDriveAuth(false);
      if (user.displayName) {
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            name: prev.profile.name || user.displayName || '',
          },
        }));
      }
      return true;
    } catch (err) {
      setAlertBanner({
        title: 'Google Drive Sign-In',
        detail: err instanceof Error ? err.message : 'Unable to connect Google Drive.',
      });
      return false;
    } finally {
      setIsSigningInDrive(false);
    }
  };

  const handleDisconnectDrive = async () => {
    await googleSignOut();
    setDriveUser(null);
    setNeedsDriveAuth(true);
  };

  const handleRestoreBackupData = (backup: Record<string, unknown>) => {
    const fallback = createDefaultState(authUser, language);
    const partial = backup as Partial<UserWellnessState>;
    setState({
      ...fallback,
      ...partial,
      profile: {
        ...fallback.profile,
        ...(partial.profile ?? {}),
      },
      water: {
        ...fallback.water,
        ...(partial.water ?? {}),
      },
      watch: {
        ...fallback.watch,
        ...(partial.watch ?? {}),
      },
    });
  };

  // Persist authenticated user state to server cleanly (debounced)
  useEffect(() => {
    if (!authToken || !hasLoadedServerState) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      fetch(`/api/user/state`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ state }),
      }).catch(() => {});
    }, 900);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [state, authToken, hasLoadedServerState]);

  const workoutMinutesToday = useMemo(
    () => state.workoutLogs.reduce((acc, log) => acc + log.actualMinutes, 0) + 20,
    [state.workoutLogs]
  );

  const sleepHoursToday = state.sleepLogs[0]?.hours ?? 7.5;

  const healthScoreData = useMemo(
    () =>
      calculateHealthScore({
        profile: state.profile,
        steps: state.watch.steps,
        waterMl: state.water.consumedMl,
        waterGoalMl: state.water.dailyGoalMl,
        sleepHours: sleepHoursToday,
        workoutMinutesToday,
        overrideScore: state.aiScoreOverride,
      }),
    [
      state.profile,
      state.watch.steps,
      state.water.consumedMl,
      state.water.dailyGoalMl,
      sleepHoursToday,
      workoutMinutesToday,
      state.aiScoreOverride,
    ]
  );

  const triggerWatchVibrationAndAlert = useCallback((reason: string, withChime = true) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([220, 100, 220]);
    }
    if (withChime) {
      playGentleChime();
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification('SwaRogya Watch & Routine Alert', { body: reason });
      } catch {
        // Ignore notification restrictions
      }
    }
    setAlertBanner({
      title: 'Smartwatch Haptic & Reminder',
      detail: reason,
    });
    setState((prev) => ({
      ...prev,
      watch: {
        ...prev.watch,
        lastVibrationReason: reason,
        lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    }));
  }, []);

  // Smartwatch Auto-Sync Live Telemetry Ticker
  useEffect(() => {
    if (!state.watch.autoSync) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (!prev.watch.autoSync) return prev;
        const deltaSteps = Math.floor(Math.random() * 7) + 2;
        const deltaBpm = Math.floor(Math.random() * 5) - 2;
        const nextBpm = Math.min(138, Math.max(62, prev.watch.heartRateBpm + deltaBpm));
        return {
          ...prev,
          watch: {
            ...prev.watch,
            heartRateBpm: nextBpm,
            steps: prev.watch.steps + deltaSteps,
            caloriesBurned: prev.watch.caloriesBurned + (deltaSteps > 5 ? 1 : 0),
            lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        };
      });
    }, 5000);
    return () => window.clearInterval(id);
  }, [state.watch.autoSync]);

  // Water Alarm Monitor
  useEffect(() => {
    if (!state.water.enabled) return;
    const id = window.setInterval(() => {
      if (Date.now() >= state.water.nextAlarmAt) {
        triggerWatchVibrationAndAlert(
          language === 'hi'
            ? `पानी पीने का समय: 250ml पानी पिएं (${state.water.consumedMl}/${state.water.dailyGoalMl} ml)`
            : `Hydration reminder: Drink 250ml water (${state.water.consumedMl}/${state.water.dailyGoalMl} ml today).`
        );
        setState((prev) => ({
          ...prev,
          water: {
            ...prev.water,
            nextAlarmAt: Date.now() + prev.water.intervalMinutes * 60 * 1000,
          },
        }));
      }
    }, 2000);
    return () => window.clearInterval(id);
  }, [
    language,
    state.water.enabled,
    state.water.nextAlarmAt,
    state.water.consumedMl,
    state.water.dailyGoalMl,
    triggerWatchVibrationAndAlert,
  ]);

  const handleConnectBluetoothWatch = async () => {
    const nav = navigator as Navigator & {
      bluetooth?: {
        requestDevice: (opts: { filters: { services: string[] }[] }) => Promise<{ name?: string }>;
      };
    };

    if (nav.bluetooth) {
      try {
        const device = await nav.bluetooth.requestDevice({
          filters: [{ services: ['heart_rate'] }],
        });
        setState((prev) => ({
          ...prev,
          watch: {
            ...prev.watch,
            connected: true,
            autoSync: true,
            deviceName: device.name || 'Bluetooth Heart Rate Watch',
            connectionType: 'Bluetooth BLE',
            lastSyncedAt: 'Just now',
          },
        }));
        triggerWatchVibrationAndAlert(`Paired with ${device.name || 'Bluetooth Watch'} via BLE.`);
        return;
      } catch {
        // Fallback to cloud auto-sync stream
      }
    }

    setState((prev) => ({
      ...prev,
      watch: {
        ...prev.watch,
        connected: true,
        autoSync: true,
        connectionType: 'Auto-Sync Cloud',
        lastSyncedAt: 'Just now',
      },
    }));
    triggerWatchVibrationAndAlert(`Connected ${state.watch.deviceName} with live Auto-Sync.`);
  };

  const runChatRequest = async (historyToSend: ChatMessage[], userPromptText: string) => {
    setIsSendingChat(true);
    setChatError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await fetch(`/api/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: historyToSend.map((m) => ({ role: m.role, content: m.content })),
          profile: state.profile,
          language,
          telemetry: {
            healthScore: healthScoreData.total,
            steps: state.watch.steps,
            waterMl: state.water.consumedMl,
            waterGoalMl: state.water.dailyGoalMl,
            sleepHours: sleepHoursToday,
            rewardPoints: state.rewardPoints,
          },
        }),
      });

      const rawText = await response.text();
      const data = safeParseJsonResponse(rawText);
      if (!response.ok) {
        const errMsg = typeof data.error === 'string' && data.error ? data.error : 'Failed to reach Hitaishi AI Coach';
        throw new Error(errMsg);
      }

      const replyText: string =
        typeof data.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : 'I have updated your wellness guidance. Let me know how you feel today.';
      const extracted =
        data.extractedProfile && typeof data.extractedProfile === 'object'
          ? (data.extractedProfile as Record<string, unknown>)
          : undefined;
      const suggestedScore =
        typeof data.suggestedHealthScore === 'number' && data.suggestedHealthScore > 0
          ? Math.min(100, Math.max(20, Math.round(data.suggestedHealthScore)))
          : undefined;

      const parsedAge = typeof extracted?.age === 'number' && extracted.age > 0 ? Math.round(extracted.age) : undefined;
      const parsedWeight = typeof extracted?.weightKg === 'number' && extracted.weightKg > 0 ? extracted.weightKg : undefined;
      const parsedGender = normalizeGender(extracted?.gender);
      const parsedGoal = normalizeGoal(extracted?.goal);

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionTips: Array.isArray(data.actionTips)
          ? data.actionTips.filter((t): t is string => typeof t === 'string')
          : undefined,
        scoreSnapshot: suggestedScore,
      };

      const historyEntry: InteractionEntry = {
        id: `hist-${Date.now()}`,
        timestamp: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        topic:
          parsedGoal ||
          state.profile.goal ||
          (userPromptText.length > 36 ? `${userPromptText.slice(0, 36)}...` : userPromptText),
        userPrompt: userPromptText,
        coachSummary: replyText,
        healthScoreAtTime: suggestedScore ?? healthScoreData.total,
      };

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...(parsedAge ? { age: parsedAge } : {}),
          ...(parsedWeight ? { weightKg: parsedWeight } : {}),
          ...(parsedGender ? { gender: parsedGender } : {}),
          ...(parsedGoal ? { goal: parsedGoal } : {}),
        },
        aiScoreOverride: suggestedScore ?? prev.aiScoreOverride,
        messages: [...prev.messages, assistantMsg],
        interactions: [historyEntry, ...prev.interactions],
      }));
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to connect to Hitaishi.');
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleSendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp,
    };

    const nextMessages = [...state.messages, userMsg];
    setState((prev) => ({ ...prev, messages: nextMessages }));
    await runChatRequest(nextMessages, trimmed);
  };

  const handleRetryLastMessage = async () => {
    const lastUserMsg = [...state.messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;
    await runChatRequest(state.messages, lastUserMsg.content);
  };

  const handleGenerateInsights = async () => {
    setIsGeneratingInsights(true);
    setInsightsError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await fetch(`/api/weekly-insights`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          profile: state.profile,
          weeklyData: state.weeklyData,
          language,
          telemetry: {
            healthScore: healthScoreData.total,
            steps: state.watch.steps,
            waterMl: state.water.consumedMl,
            sleepHours: sleepHoursToday,
            rewardPoints: state.rewardPoints,
          },
        }),
      });
      const rawText = await response.text();
      const data = safeParseJsonResponse(rawText);
      if (!response.ok) {
        const errMsg = typeof data.error === 'string' && data.error ? data.error : 'Could not generate weekly insights.';
        throw new Error(errMsg);
      }

      setState((prev) => ({
        ...prev,
        weeklyInsights: {
          headline: typeof data.headline === 'string' ? data.headline : 'Weekly Wellness Summary',
          summary: typeof data.summary === 'string' ? data.summary : '',
          trends: Array.isArray(data.trends)
            ? data.trends.filter((t): t is string => typeof t === 'string')
            : [],
          nextWeekFocus: typeof data.nextWeekFocus === 'string' ? data.nextWeekFocus : '',
          generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      }));
    } catch (err) {
      setInsightsError(err instanceof Error ? err.message : 'Unable to generate insights.');
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const handleCompleteWorkout = (params: {
    title: string;
    category: 'Yoga' | 'Gym';
    targetMinutes: number;
    actualMinutes: number;
    scheduleId?: string;
  }) => {
    const overtimeMinutes = Math.max(0, params.actualMinutes - params.targetMinutes);
    const pointsEarned = Math.floor(overtimeMinutes / 5);

    const newLog: WorkoutLog = {
      id: `wlog-${Date.now()}`,
      title: params.title,
      category: params.category,
      targetMinutes: params.targetMinutes,
      actualMinutes: params.actualMinutes,
      overtimeMinutes,
      pointsEarned,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setState((prev) => {
      const updatedWeekly = [...prev.weeklyData];
      const lastIdx = updatedWeekly.length - 1;
      updatedWeekly[lastIdx] = {
        ...updatedWeekly[lastIdx],
        workoutMinutes: updatedWeekly[lastIdx].workoutMinutes + params.actualMinutes,
      };
      return {
        ...prev,
        rewardPoints: prev.rewardPoints + pointsEarned,
        workoutLogs: [newLog, ...prev.workoutLogs],
        weeklyData: updatedWeekly,
        schedule: params.scheduleId
          ? prev.schedule.map((s) =>
              s.id === params.scheduleId ? { ...s, completedToday: true } : s
            )
          : prev.schedule,
      };
    });

    triggerWatchVibrationAndAlert(
      pointsEarned > 0
        ? `Session completed (${params.actualMinutes}m)! Earned +${pointsEarned} Overtime Reward Point${pointsEarned > 1 ? 's' : ''}.`
        : `Session completed (${params.actualMinutes}m). Tip: Train 5+ mins extra next time to earn bonus points!`
    );
  };

  const handleLogWater = (ml: number) => {
    setState((prev) => {
      const nextConsumed = prev.water.consumedMl + ml;
      const updatedWeekly = [...prev.weeklyData];
      const lastIdx = updatedWeekly.length - 1;
      updatedWeekly[lastIdx] = {
        ...updatedWeekly[lastIdx],
        waterLiters: Number((nextConsumed / 1000).toFixed(1)),
      };
      return {
        ...prev,
        weeklyData: updatedWeekly,
        water: {
          ...prev.water,
          consumedMl: nextConsumed,
          lastDrinkAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          nextAlarmAt: Date.now() + prev.water.intervalMinutes * 60 * 1000,
        },
      };
    });
  };

  const handleUpdateWaterAlarm = (partial: Partial<WaterAlarmConfig>) => {
    if (
      partial.enabled &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => {});
    }
    setState((prev) => ({
      ...prev,
      water: { ...prev.water, ...partial },
    }));
  };

  const handleLogSleep = (hours: number, quality: SleepLog['quality']) => {
    setState((prev) => {
      const updatedWeekly = [...prev.weeklyData];
      const lastIdx = updatedWeekly.length - 1;
      updatedWeekly[lastIdx] = {
        ...updatedWeekly[lastIdx],
        sleepHours: hours,
      };
      return {
        ...prev,
        weeklyData: updatedWeekly,
        sleepLogs: [{ date: 'Today', hours, quality }, ...prev.sleepLogs.slice(0, 6)],
      };
    });
  };

  // Dedicated Login Page view when triggered by user
  if (showLoginPage) {
    return (
      <LoginView
        language={language}
        onChangeLanguage={setLanguage}
        onAuthSuccess={handleAuthSuccess}
        onGoogleSignIn={async () => {
          const ok = await handleConnectDrive();
          if (ok) {
            setShowLoginPage(false);
            setActiveSection('profile');
          }
        }}
        isGoogleSigningIn={isSigningInDrive}
        onBackToWebsite={() => setShowLoginPage(false)}
      />
    );
  }

  const isWebsiteMode = activeSection === 'overview';
  const isHi = language === 'hi';
  const effectiveAuthUser: AuthUser | null =
    authUser ??
    (driveUser
      ? {
          id: driveUser.uid,
          name: driveUser.displayName || state.profile.name || 'Friend',
          email: driveUser.email || '',
        }
      : null);

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#15221B] pb-16 md:pb-0">
      <TopBar
        activeSection={activeSection}
        language={language}
        isAuthenticated={Boolean(effectiveAuthUser)}
        onNavigate={setActiveSection}
        onOpenLogin={() => setShowLoginPage(true)}
      />

      {/* Active Reminder / Watch Vibration Toast */}
      {alertBanner && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-xl border border-[#C2D8C8] bg-[#EDF3EE] px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2E6A4F] text-white">
                <Vibrate className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#15221B] truncate">{alertBanner.title}</p>
                <p className="text-xs text-[#4F6157] truncate">{alertBanner.detail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAlertBanner(null)}
              aria-label="Dismiss reminder"
              className="p-1.5 rounded-lg text-[#4F6157] hover:bg-white shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {isWebsiteMode ? (
        <WebsiteOverview
          authUser={effectiveAuthUser}
          profile={state.profile}
          language={language}
          healthScore={healthScoreData.total}
          rewardPoints={state.rewardPoints}
          watch={state.watch}
          onChangeLanguage={setLanguage}
          onOpenLogin={() => setShowLoginPage(true)}
          onLogout={handleLogout}
          onNavigate={setActiveSection}
        />
      ) : (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          {/* App Workspace Context Strip */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5DD] pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <Sun className="h-4 w-4 text-[#2E6A4F]" />
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#15221B]">
                {activeSection === 'dashboard' &&
                  (isHi ? 'प्रगति एवं स्वास्थ्य डैशबोर्ड' : 'Progress & Health Dashboard')}
                {activeSection === 'coach' &&
                  (isHi ? 'हितैषी AI स्वास्थ्य परामर्श' : 'Hitaishi AI Consultation')}
                {activeSection === 'workouts' &&
                  (isHi ? 'योग, जिम स्टूडियो व ओवरटाइम टाइमर' : 'Yoga, Gym Studio & Overtime Timer')}
                {activeSection === 'routine' &&
                  (isHi ? 'डाइट प्लान, पानी अलार्म व सुबह की दिनचर्या' : 'Diet Plan, Water Alarm & Morning Routine')}
                {activeSection === 'notes' &&
                  (isHi ? 'स्वास्थ्य नोट्स व रिवॉर्ड वॉलेट' : 'Wellness Notes & Reward Wallet')}
                {activeSection === 'profile' &&
                  (isHi ? 'उपयोगकर्ता प्रोफ़ाइल व सेटिंग्स' : 'User Profile & Preferences')}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Language Switcher */}
              <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-[#DCE5DD]">
                <Globe className="h-3.5 w-3.5 text-[#2E6A4F] ml-1.5" />
                {(
                  [
                    { id: 'en', label: 'EN' },
                    { id: 'hi', label: 'हिन्दी' },
                    { id: 'hinglish', label: 'Hinglish' },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguage(lang.id)}
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      language === lang.id
                        ? 'bg-[#2E6A4F] text-white'
                        : 'text-[#4F6157] hover:text-[#15221B]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('profile')}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors min-h-[40px] ${
                  activeSection === 'profile'
                    ? 'border-[#2E6A4F] bg-[#EDF3EE] text-[#2E6A4F]'
                    : 'border-[#C9D7CD] bg-white text-[#15221B] hover:bg-[#EDF3EE]'
                }`}
              >
                <User className="h-3.5 w-3.5 text-[#2E6A4F]" />
                <span>{isHi ? 'प्रोफ़ाइल' : 'Profile'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  triggerWatchVibrationAndAlert(
                    `Morning routine (${state.profile.wakeUpTime}) & hydration check synced to watch.`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9D7CD] bg-white px-3.5 py-2 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[40px]"
              >
                <BellRing className="h-3.5 w-3.5 text-[#1F5E8E]" />
                <span>{isHi ? 'वॉच अलर्ट' : 'Watch Alert'}</span>
              </button>

              <PWAInstallButton variant="primary" language={language} />

              {effectiveAuthUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  title={`Signed in as ${effectiveAuthUser.email}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-white px-3 py-2 text-xs font-medium text-[#4F6157] hover:text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[40px]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isHi ? 'लॉग आउट' : 'Sign Out'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowLoginPage(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#184B73] transition-colors min-h-[40px]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{isHi ? 'साइन इन' : 'Sign In'}</span>
                </button>
              )}
            </div>
          </div>

          {/* 2-Column App Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              className={
                activeSection === 'notes'
                  ? 'lg:col-span-12'
                  : 'lg:col-span-8 xl:col-span-9'
              }
            >
              {activeSection === 'dashboard' && (
                <DashboardView
                  profile={state.profile}
                  healthScoreData={healthScoreData}
                  rewardPoints={state.rewardPoints}
                  watch={state.watch}
                  waterMl={state.water.consumedMl}
                  waterGoalMl={state.water.dailyGoalMl}
                  sleepHours={sleepHoursToday}
                  weeklyData={state.weeklyData}
                  interactions={state.interactions}
                  weeklyInsights={state.weeklyInsights}
                  onToggleAutoSync={() =>
                    setState((prev) => ({
                      ...prev,
                      watch: { ...prev.watch, autoSync: !prev.watch.autoSync },
                    }))
                  }
                  onConnectBluetoothWatch={handleConnectBluetoothWatch}
                  onSelectWatchModel={(deviceName) =>
                    setState((prev) => ({
                      ...prev,
                      watch: { ...prev.watch, deviceName },
                    }))
                  }
                  onTriggerVibration={(reason) => triggerWatchVibrationAndAlert(reason)}
                  onGenerateInsights={handleGenerateInsights}
                  isGeneratingInsights={isGeneratingInsights}
                  insightsError={insightsError}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === 'coach' && (
                <AICoachView
                  profile={state.profile}
                  language={language}
                  healthScore={healthScoreData.total}
                  messages={state.messages}
                  isSending={isSendingChat}
                  error={chatError}
                  onChangeLanguage={setLanguage}
                  onUpdateProfile={(partial) =>
                    setState((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, ...partial },
                    }))
                  }
                  onSendMessage={handleSendChatMessage}
                  onRetryLastMessage={handleRetryLastMessage}
                />
              )}

              {activeSection === 'workouts' && (
                <WorkoutsTimerView
                  videos={state.videos}
                  schedule={state.schedule}
                  workoutLogs={state.workoutLogs}
                  rewardPoints={state.rewardPoints}
                  onAddVideo={(video) =>
                    setState((prev) => ({ ...prev, videos: [video, ...prev.videos] }))
                  }
                  onDeleteVideo={(id) =>
                    setState((prev) => ({
                      ...prev,
                      videos: prev.videos.filter((v) => v.id !== id),
                    }))
                  }
                  onAddSchedule={(item) =>
                    setState((prev) => ({ ...prev, schedule: [...prev.schedule, item] }))
                  }
                  onCompleteWorkout={handleCompleteWorkout}
                  onTriggerWatchReminder={(reason) => triggerWatchVibrationAndAlert(reason)}
                />
              )}

              {activeSection === 'routine' && (
                <DietWaterSleepView
                  profile={state.profile}
                  water={state.water}
                  sleepLogs={state.sleepLogs}
                  onLogWater={handleLogWater}
                  onUpdateWaterAlarm={handleUpdateWaterAlarm}
                  onRingTestWaterAlarm={() =>
                    triggerWatchVibrationAndAlert(
                      `Water Alarm: Time to drink 250ml water (${state.water.consumedMl}/${state.water.dailyGoalMl} ml).`
                    )
                  }
                  onUpdateSleepSchedule={(bedTime, wakeUpTime) =>
                    setState((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, bedTime, wakeUpTime },
                    }))
                  }
                  onLogSleep={handleLogSleep}
                  onAskAIForRecipe={(prompt) => {
                    setActiveSection('coach');
                    handleSendChatMessage(prompt);
                  }}
                />
              )}

              {activeSection === 'notes' && (
                <NotesColumn
                  notes={state.notes}
                  rewardPoints={state.rewardPoints}
                  workoutLogs={state.workoutLogs}
                  isDriveConnected={!needsDriveAuth && Boolean(driveUser)}
                  onOpenDriveSync={() => setActiveSection('profile')}
                  onAddNote={(note) =>
                    setState((prev) => ({
                      ...prev,
                      notes: [
                        {
                          ...note,
                          id: `note-${Date.now()}`,
                          updatedAt: new Date().toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          }),
                        },
                        ...prev.notes,
                      ],
                    }))
                  }
                  onTogglePin={(id) =>
                    setState((prev) => ({
                      ...prev,
                      notes: prev.notes.map((n) =>
                        n.id === id ? { ...n, pinned: !n.pinned } : n
                      ),
                    }))
                  }
                  onDeleteNote={(id) =>
                    setState((prev) => ({
                      ...prev,
                      notes: prev.notes.filter((n) => n.id !== id),
                    }))
                  }
                />
              )}

              {activeSection === 'profile' && (
                <ProfileView
                  authUser={effectiveAuthUser}
                  profile={state.profile}
                  language={language}
                  healthScore={healthScoreData.total}
                  rewardPoints={state.rewardPoints}
                  waterGoalMl={state.water.dailyGoalMl}
                  watch={state.watch}
                  driveUser={driveUser}
                  needsDriveAuth={needsDriveAuth}
                  isSigningInDrive={isSigningInDrive}
                  wellnessBackupPayload={state as unknown as Record<string, unknown>}
                  notes={state.notes}
                  onConnectDrive={async () => {
                    await handleConnectDrive();
                  }}
                  onDisconnectDrive={handleDisconnectDrive}
                  onRestoreBackupData={handleRestoreBackupData}
                  onChangeLanguage={setLanguage}
                  onSaveProfile={(updatedProfile, nextWaterGoalMl) =>
                    setState((prev) => ({
                      ...prev,
                      profile: updatedProfile,
                      water: {
                        ...prev.water,
                        dailyGoalMl: nextWaterGoalMl,
                      },
                    }))
                  }
                  onOpenLogin={() => setShowLoginPage(true)}
                  onLogout={handleLogout}
                  onTalkToHitaishi={() => setActiveSection('coach')}
                />
              )}
            </div>

            {/* Persistent Right-Hand Notes Column on Desktop */}
            {activeSection !== 'notes' && (
              <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
                <NotesColumn
                  notes={state.notes}
                  rewardPoints={state.rewardPoints}
                  workoutLogs={state.workoutLogs}
                  isDriveConnected={!needsDriveAuth && Boolean(driveUser)}
                  onOpenDriveSync={() => setActiveSection('profile')}
                  onAddNote={(note) =>
                    setState((prev) => ({
                      ...prev,
                      notes: [
                        {
                          ...note,
                          id: `note-${Date.now()}`,
                          updatedAt: new Date().toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          }),
                        },
                        ...prev.notes,
                      ],
                    }))
                  }
                  onTogglePin={(id) =>
                    setState((prev) => ({
                      ...prev,
                      notes: prev.notes.map((n) =>
                        n.id === id ? { ...n, pinned: !n.pinned } : n
                      ),
                    }))
                  }
                  onDeleteNote={(id) =>
                    setState((prev) => ({
                      ...prev,
                      notes: prev.notes.filter((n) => n.id !== id),
                    }))
                  }
                />
              </div>
            )}
          </div>
        </main>
      )}

      {/* Floating Hitaishi Side Popup (visible across Live Website and all App tabs except full Coach tab) */}
      {activeSection !== 'coach' && (
        <HitaishiPopup
          language={language}
          messages={state.messages}
          isSending={isSendingChat}
          error={chatError}
          onChangeLanguage={setLanguage}
          onSendMessage={handleSendChatMessage}
          onRetryLastMessage={handleRetryLastMessage}
          onExpandToCoach={() => setActiveSection('coach')}
        />
      )}

      {/* Offline Mode Indicator */}
      {!isOnline && (
        <div className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#1F5E8E] px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Offline Mode — Cached routine &amp; timers active</span>
        </div>
      )}

      <MobileNavBar activeSection={activeSection} language={language} onNavigate={setActiveSection} />
    </div>
  );
}
