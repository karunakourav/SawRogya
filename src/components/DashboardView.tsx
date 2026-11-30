import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bluetooth,
  Droplets,
  HeartPulse,
  MessageSquareText,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Vibrate,
  Watch,
} from 'lucide-react';
import {
  AppSection,
  InteractionEntry,
  UserProfile,
  WatchMetrics,
  WeeklyDayStat,
  WeeklyInsightReport,
} from '../types';

interface DashboardViewProps {
  profile: UserProfile;
  healthScoreData: { total: number; breakdown: { label: string; score: number; max: number }[] };
  rewardPoints: number;
  watch: WatchMetrics;
  waterMl: number;
  waterGoalMl: number;
  sleepHours: number;
  weeklyData: WeeklyDayStat[];
  interactions: InteractionEntry[];
  weeklyInsights: WeeklyInsightReport | null;
  onToggleAutoSync: () => void;
  onConnectBluetoothWatch: () => Promise<void>;
  onSelectWatchModel: (name: string) => void;
  onTriggerVibration: (reason: string) => void;
  onGenerateInsights: () => Promise<void>;
  isGeneratingInsights: boolean;
  insightsError: string | null;
  onNavigate: (section: AppSection) => void;
}

type TrendMetricKey = 'steps' | 'workoutMinutes' | 'sleepHours' | 'waterLiters';

const WATCH_MODELS = [
  'Apple Watch Series',
  'Garmin Venu',
  'Samsung Galaxy Watch',
  'Noise ColorFit',
  'Mi Smart Band',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  healthScoreData,
  rewardPoints,
  watch,
  waterMl,
  waterGoalMl,
  sleepHours,
  weeklyData,
  interactions,
  weeklyInsights,
  onToggleAutoSync,
  onConnectBluetoothWatch,
  onSelectWatchModel,
  onTriggerVibration,
  onGenerateInsights,
  isGeneratingInsights,
  insightsError,
  onNavigate,
}) => {
  const [trendMetric, setTrendMetric] = useState<TrendMetricKey>('steps');
  const [historySearch, setHistorySearch] = useState('');

  const filteredInteractions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return interactions;
    return interactions.filter(
      (item) =>
        item.topic.toLowerCase().includes(q) ||
        item.userPrompt.toLowerCase().includes(q) ||
        item.coachSummary.toLowerCase().includes(q)
    );
  }, [interactions, historySearch]);

  const metricConfig: Record<
    TrendMetricKey,
    { label: string; unit: string; color: string; maxVal: number }
  > = {
    steps: { label: 'Daily Steps', unit: 'steps', color: '#2E6A4F', maxVal: 12000 },
    workoutMinutes: { label: 'Workout Time', unit: 'min', color: '#1F5E8E', maxVal: 50 },
    sleepHours: { label: 'Sleep Duration', unit: 'hrs', color: '#3E7B8C', maxVal: 10 },
    waterLiters: { label: 'Water Intake', unit: 'L', color: '#2A70A3', maxVal: 3.5 },
  };

  const activeMetric = metricConfig[trendMetric];
  const scoreStrokeDash = 2 * Math.PI * 40;
  const scoreOffset = scoreStrokeDash - (healthScoreData.total / 100) * scoreStrokeDash;

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Health Score Card */}
        <div className="rounded-2xl border border-[#DCE5DD] bg-white p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#4F6157]">Holistic Health Score</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
                {healthScoreData.total}
              </span>
              <span className="text-xs text-[#4F6157]">/ 100</span>
            </div>
            <p className="mt-1 text-xs text-[#2E6A4F]">
              {profile.goal ? `Goal: ${profile.goal}` : 'Complete AI profile to calibrate'}
            </p>
          </div>
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#E4EFE7" strokeWidth="9" />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#2E6A4F"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={scoreStrokeDash}
                strokeDashoffset={scoreOffset}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold text-[#15221B] tabular-nums">
              {healthScoreData.total}%
            </span>
          </div>
        </div>

        {/* Reward Points Wallet */}
        <div className="rounded-2xl border border-[#DCE5DD] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#4F6157]">Overtime Reward Points</p>
            <Award className="h-4 w-4 text-[#2E6A4F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
              {rewardPoints}
            </span>
            <span className="text-xs text-[#4F6157]">pts earned</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workouts')}
            className="mt-2 text-left text-xs font-medium text-[#1F5E8E] hover:underline"
          >
            +1 pt per 5 extra workout mins →
          </button>
        </div>

        {/* Hydration Progress */}
        <div className="rounded-2xl border border-[#DCE5DD] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#4F6157]">Today&apos;s Hydration</p>
            <Droplets className="h-4 w-4 text-[#1F5E8E]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
              {waterMl}
            </span>
            <span className="text-xs text-[#4F6157] tabular-nums">/ {waterGoalMl} ml</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E6F0F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1F5E8E] transition-all"
              style={{ width: `${Math.min(100, Math.round((waterMl / waterGoalMl) * 100))}%` }}
            />
          </div>
        </div>

        {/* Sleep Recovery */}
        <div className="rounded-2xl border border-[#DCE5DD] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#4F6157]">Last Night&apos;s Sleep</p>
            <Moon className="h-4 w-4 text-[#1F5E8E]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
              {sleepHours.toFixed(1)}
            </span>
            <span className="text-xs text-[#4F6157]">hrs</span>
          </div>
          <p className="mt-2 text-xs text-[#4F6157] tabular-nums">
            Schedule: {profile.bedTime} → {profile.wakeUpTime}
          </p>
        </div>
      </div>

      {/* Health Score Breakdown + Smartwatch Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Smartwatch & Fitness Tracker Connectivity */}
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E8E]">
                <Watch className="h-4 w-4" />
                <span>Smartwatch &amp; Fitness Tracker Sync</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#15221B]">
                {watch.deviceName}
              </h2>
              <p className="mt-0.5 text-xs text-[#4F6157]">
                {watch.connectionType} · Last synced {watch.lastSyncedAt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoSync}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors min-h-[40px] ${
                  watch.autoSync
                    ? 'bg-[#E4EFE7] text-[#2E6A4F] border border-[#C2D8C8]'
                    : 'bg-[#F7F8F4] text-[#4F6157] border border-[#DCE5DD]'
                }`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${watch.autoSync ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
                <span>{watch.autoSync ? 'Auto-Sync On' : 'Auto-Sync Paused'}</span>
              </button>

              <button
                type="button"
                onClick={onConnectBluetoothWatch}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#184B73] transition-colors min-h-[40px]"
              >
                <Bluetooth className="h-3.5 w-3.5" />
                <span>Pair Watch (BLE)</span>
              </button>
            </div>
          </div>

          {/* Device selector + Live telemetry grid */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <label htmlFor="watch-model" className="text-xs text-[#4F6157]">
              Active Tracker:
            </label>
            <select
              id="watch-model"
              value={watch.deviceName}
              onChange={(e) => onSelectWatchModel(e.target.value)}
              className="rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-3 py-1.5 text-xs font-medium text-[#15221B] focus:outline-2 focus:outline-[#1F5E8E]"
            >
              {WATCH_MODELS.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EDF3EE]">
            <div>
              <p className="text-xs text-[#4F6157] flex items-center gap-1">
                <HeartPulse className="h-3.5 w-3.5 text-[#1F5E8E]" /> Heart Rate
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#15221B] tabular-nums">
                {watch.heartRateBpm} <span className="text-xs font-normal text-[#4F6157]">BPM</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4F6157] flex items-center gap-1">
                <Activity className="h-3.5 w-3.5 text-[#2E6A4F]" /> Steps
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#15221B] tabular-nums">
                {watch.steps.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4F6157]">Active Burn</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#15221B] tabular-nums">
                {watch.caloriesBurned} <span className="text-xs font-normal text-[#4F6157]">kcal</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4F6157]">Blood Oxygen</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#15221B] tabular-nums">
                {watch.spo2}% <span className="text-xs font-normal text-[#4F6157]">SpO2</span>
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EDF3EE] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#4F6157]">
              {watch.lastVibrationReason
                ? `Last haptic alert: ${watch.lastVibrationReason}`
                : 'Watch vibrates automatically for exercise timers and water alarms.'}
            </p>
            <button
              type="button"
              onClick={() => onTriggerVibration('Manual Watch Haptic Check')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[40px]"
            >
              <Vibrate className="h-3.5 w-3.5 text-[#2E6A4F]" />
              <span>Test Watch Vibration</span>
            </button>
          </div>
        </div>

        {/* Health Score Factors Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-[#EDF3EE]/70 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#15221B]">
              Score Drivers
            </h2>
            <p className="mt-1 text-xs text-[#4F6157]">
              Calculated live from your profile, synced activity, hydration, and sleep schedule.
            </p>

            <div className="mt-5 space-y-4">
              {healthScoreData.breakdown.map((item) => {
                const pct = Math.round((item.score / item.max) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs font-medium text-[#15221B]">
                      <span>{item.label}</span>
                      <span className="font-mono tabular-nums text-[#4F6157]">
                        {item.score}/{item.max}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-white overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2E6A4F] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('coach')}
              className="w-full rounded-xl bg-[#2E6A4F] py-2.5 text-xs font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
            >
              Update Age, Weight &amp; Goals with Hitaishi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="w-full rounded-xl border border-[#C9D7CD] bg-white py-2.5 text-xs font-medium text-[#15221B] hover:bg-[#F7F8F4] transition-colors min-h-[40px]"
            >
              Edit Full User Profile
            </button>
          </div>
        </div>
      </div>

      {/* Weekly Fitness Trends & AI Insights */}
      <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#15221B]">
              Weekly Fitness Trends &amp; Insights
            </h2>
            <p className="mt-0.5 text-xs text-[#4F6157]">
              7-day activity, sleep, and hydration trends synced from your routine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#F7F8F4] p-1 border border-[#DCE5DD]">
              {(['steps', 'workoutMinutes', 'sleepHours', 'waterLiters'] as TrendMetricKey[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTrendMetric(key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      trendMetric === key
                        ? 'bg-[#2E6A4F] text-white'
                        : 'text-[#4F6157] hover:text-[#15221B]'
                    }`}
                  >
                    {key === 'steps'
                      ? 'Steps'
                      : key === 'workoutMinutes'
                        ? 'Workouts'
                        : key === 'sleepHours'
                          ? 'Sleep'
                          : 'Water'}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={onGenerateInsights}
              disabled={isGeneratingInsights}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-4 py-2 text-xs font-medium text-white hover:bg-[#184B73] disabled:opacity-60 transition-colors min-h-[40px] whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isGeneratingInsights ? 'Analyzing...' : 'Generate AI Weekly Insights'}</span>
            </button>
          </div>
        </div>

        {/* 7-Day Visual Bar Chart */}
        <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
          {weeklyData.map((d) => {
            const rawVal = d[trendMetric];
            const heightPct = Math.max(12, Math.min(100, Math.round((rawVal / activeMetric.maxVal) * 100)));
            return (
              <div key={d.day} className="flex flex-col items-center h-full justify-end gap-1.5">
                <span className="font-mono text-[11px] text-[#4F6157] tabular-nums">
                  {trendMetric === 'steps'
                    ? `${(rawVal / 1000).toFixed(1)}k`
                    : `${rawVal}`}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-lg transition-all"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: activeMetric.color,
                      opacity: 0.88,
                    }}
                    title={`${d.day}: ${rawVal} ${activeMetric.unit}`}
                  />
                </div>
                <span className="text-xs font-medium text-[#15221B]">{d.day}</span>
              </div>
            );
          })}
        </div>

        {insightsError && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {insightsError}
          </p>
        )}

        {weeklyInsights && (
          <div className="mt-6 pt-5 border-t border-[#EDF3EE] grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#2E6A4F]">
                AI Weekly Report · {weeklyInsights.generatedAt}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#15221B]">
                {weeklyInsights.headline}
              </h3>
              <p className="mt-1.5 text-sm text-[#4F6157] leading-relaxed">
                {weeklyInsights.summary}
              </p>
            </div>
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-semibold text-[#15221B]">Observed Trends &amp; Next Week Focus</p>
              <ul className="space-y-1.5 text-xs text-[#4F6157]">
                {weeklyInsights.trends.map((t, idx) => (
                  <li key={idx}>• {t}</li>
                ))}
              </ul>
              <p className="pt-2 text-xs font-medium text-[#1F5E8E]">
                Next week priority: {weeklyInsights.nextWeekFocus}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Hitaishi Interaction History */}
      <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#15221B]">
              Hitaishi Consultation History
            </h2>
            <p className="mt-0.5 text-xs text-[#4F6157]">
              Complete log of past Hitaishi conversations, health score snapshots, and personalized advice.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-[#4F6157] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search past advice..."
              className="w-full rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] pl-9 pr-3 py-2 text-xs text-[#15221B] placeholder:text-[#6B7E73] focus:outline-2 focus:outline-[#2E6A4F]"
            />
          </div>
        </div>

        {filteredInteractions.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#DCE5DD] bg-[#F7F8F4] p-6 text-center">
            <MessageSquareText className="h-6 w-6 text-[#4F6157] mx-auto" />
            <p className="mt-2 text-sm font-medium text-[#15221B]">No interactions recorded yet</p>
            <p className="mt-1 text-xs text-[#4F6157]">
              Start a conversation with Hitaishi to log your health check and personalized tips.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('coach')}
              className="mt-4 rounded-xl bg-[#2E6A4F] px-4 py-2 text-xs font-medium text-white hover:bg-[#24553F]"
            >
              Talk to Hitaishi
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#EDF3EE]">
            {filteredInteractions.map((entry) => (
              <div key={entry.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F6157]">
                    <span className="font-semibold text-[#15221B]">{entry.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{entry.timestamp}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#2E6A4F]">
                      Score {entry.healthScoreAtTime}/100
                    </span>
                  </div>
                  <p className="text-xs text-[#4F6157]">
                    <strong className="text-[#15221B]">You:</strong> {entry.userPrompt}
                  </p>
                  <p className="text-sm text-[#15221B] leading-relaxed">{entry.coachSummary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('coach')}
                  className="text-xs font-medium text-[#1F5E8E] hover:underline whitespace-nowrap shrink-0 self-start"
                >
                  Continue Chat →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
