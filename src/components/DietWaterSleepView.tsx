import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  ChefHat,
  Clock,
  Droplets,
  Moon,
  Plus,
  Sun,
  Utensils,
} from 'lucide-react';
import {
  HEALTHY_RECIPES,
  RECIPE_IMAGE,
  buildMorningRoutine,
  getDailyDietPlan,
} from '../data/wellnessData';
import { SleepLog, UserProfile, WaterAlarmConfig } from '../types';

interface DietWaterSleepViewProps {
  profile: UserProfile;
  water: WaterAlarmConfig;
  sleepLogs: SleepLog[];
  onLogWater: (ml: number) => void;
  onUpdateWaterAlarm: (partial: Partial<WaterAlarmConfig>) => void;
  onRingTestWaterAlarm: () => void;
  onUpdateSleepSchedule: (bedTime: string, wakeUpTime: string) => void;
  onLogSleep: (hours: number, quality: SleepLog['quality']) => void;
  onAskAIForRecipe: (prompt: string) => void;
}

export const DietWaterSleepView: React.FC<DietWaterSleepViewProps> = ({
  profile,
  water,
  sleepLogs,
  onLogWater,
  onUpdateWaterAlarm,
  onRingTestWaterAlarm,
  onUpdateSleepSchedule,
  onLogSleep,
  onAskAIForRecipe,
}) => {
  const [countdownText, setCountdownText] = useState('45:00');
  const [sleepHoursInput, setSleepHoursInput] = useState(
    String(sleepLogs[0]?.hours ?? 7.5)
  );
  const [sleepQualityInput, setSleepQualityInput] = useState<SleepLog['quality']>(
    sleepLogs[0]?.quality ?? 'Restful'
  );
  const [checkedRoutineSteps, setCheckedRoutineSteps] = useState<Record<number, boolean>>({});
  const [expandedRecipeId, setExpandedRecipeId] = useState<string>(HEALTHY_RECIPES[0].id);

  useEffect(() => {
    const updateCountdown = () => {
      if (!water.enabled) {
        setCountdownText('Paused');
        return;
      }
      const diffSec = Math.max(0, Math.floor((water.nextAlarmAt - Date.now()) / 1000));
      const m = Math.floor(diffSec / 60);
      const s = diffSec % 60;
      setCountdownText(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [water.enabled, water.nextAlarmAt]);

  const morningRoutine = useMemo(
    () => buildMorningRoutine(profile.wakeUpTime, profile.goal),
    [profile.wakeUpTime, profile.goal]
  );

  const dailyPlan = useMemo(() => getDailyDietPlan(profile.goal), [profile.goal]);
  const waterPct = Math.min(100, Math.round((water.consumedMl / water.dailyGoalMl) * 100));

  const handleSleepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hrs = Math.min(14, Math.max(2, Number(sleepHoursInput) || 7.5));
    onLogSleep(hrs, sleepQualityInput);
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Water Alarm & Sleep-Synced Morning Routine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Water Alarm & Hydration Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E8E]">
                <Droplets className="h-4 w-4" />
                <span>Smart Hydration &amp; Water Alarm</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateWaterAlarm({
                    enabled: !water.enabled,
                    nextAlarmAt: Date.now() + water.intervalMinutes * 60 * 1000,
                  })
                }
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  water.enabled
                    ? 'bg-[#1F5E8E] text-white'
                    : 'bg-[#F7F8F4] border border-[#DCE5DD] text-[#4F6157]'
                }`}
              >
                {water.enabled ? 'Alarm On' : 'Alarm Off'}
              </button>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
                  {water.consumedMl}
                </span>
                <span className="ml-1 text-sm text-[#4F6157] tabular-nums">
                  / {water.dailyGoalMl} ml
                </span>
              </div>
              <span className="font-mono text-sm font-semibold text-[#1F5E8E] tabular-nums">
                {waterPct}%
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#E6F0F7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1F5E8E] transition-all"
                style={{ width: `${waterPct}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onLogWater(250)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E6F0F7] px-3 py-2.5 text-xs font-semibold text-[#1F5E8E] hover:bg-[#D5E6F3] transition-colors min-h-[44px]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>+250 ml Glass</span>
              </button>
              <button
                type="button"
                onClick={() => onLogWater(500)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2E6A4F] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>+500 ml Bottle</span>
              </button>
            </div>

            {/* Alarm Interval Selector */}
            <div className="mt-5 pt-4 border-t border-[#EDF3EE] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4F6157]">Remind every:</span>
                <span className="font-mono font-semibold text-[#15221B] tabular-nums">
                  Next: {countdownText}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      onUpdateWaterAlarm({
                        intervalMinutes: mins,
                        enabled: true,
                        nextAlarmAt: Date.now() + mins * 60 * 1000,
                      })
                    }
                    className={`rounded-lg py-2 text-xs font-mono tabular-nums transition-colors ${
                      water.intervalMinutes === mins
                        ? 'bg-[#1F5E8E] text-white'
                        : 'bg-[#F7F8F4] text-[#4F6157] border border-[#DCE5DD] hover:text-[#15221B]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRingTestWaterAlarm}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] py-2.5 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[44px]"
          >
            <Bell className="h-3.5 w-3.5 text-[#1F5E8E]" />
            <span>Ring Water Alarm &amp; Vibrate Watch</span>
          </button>
        </div>

        {/* Sleep Schedule & Auto-Delivered Morning Routine */}
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#2E6A4F]">
                <Moon className="h-4 w-4" />
                <span>Sleep Schedule &amp; Wake-Up Routine</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#15221B]">
                Morning Routine Delivered at {profile.wakeUpTime}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-[#4F6157]">
                Bed
                <input
                  type="time"
                  value={profile.bedTime}
                  onChange={(e) => onUpdateSleepSchedule(e.target.value, profile.wakeUpTime)}
                  className="ml-1.5 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2 py-1 text-xs font-mono text-[#15221B]"
                />
              </label>
              <label className="text-xs text-[#4F6157]">
                Wake
                <input
                  type="time"
                  value={profile.wakeUpTime}
                  onChange={(e) => onUpdateSleepSchedule(profile.bedTime, e.target.value)}
                  className="ml-1.5 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2 py-1 text-xs font-mono text-[#15221B]"
                />
              </label>
            </div>
          </div>

          {/* Sleep Log Mini-Form */}
          <form
            onSubmit={handleSleepSubmit}
            className="rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] p-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-medium text-[#15221B]">Log Last Night:</span>
              <input
                type="number"
                min={2}
                max={14}
                step={0.5}
                value={sleepHoursInput}
                onChange={(e) => setSleepHoursInput(e.target.value)}
                aria-label="Sleep hours"
                className="w-16 rounded-lg border border-[#C9D7CD] bg-white px-2.5 py-1.5 font-mono text-xs text-[#15221B]"
              />
              <span className="text-[#4F6157]">hrs</span>
              <select
                value={sleepQualityInput}
                onChange={(e) => setSleepQualityInput(e.target.value as SleepLog['quality'])}
                className="rounded-lg border border-[#C9D7CD] bg-white px-2.5 py-1.5 text-xs text-[#15221B]"
              >
                <option value="Restful">Restful</option>
                <option value="Moderate">Moderate</option>
                <option value="Light">Light</option>
              </select>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#2E6A4F] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#24553F]"
            >
              Save Sleep Log
            </button>
          </form>

          {/* Auto-Timed Morning Routine Checklist */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#15221B]">
              <Sun className="h-4 w-4 text-[#2E6A4F]" />
              <span>Your Complete Morning Sequence (Synced to Wake-Up Time)</span>
            </div>
            <div className="mt-3 divide-y divide-[#EDF3EE]">
              {morningRoutine.map((step, idx) => {
                const done = !!checkedRoutineSteps[idx];
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() =>
                      setCheckedRoutineSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="w-full py-3 flex items-start gap-3 text-left hover:bg-[#F7F8F4]/70 rounded-lg px-2 transition-colors"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        done
                          ? 'bg-[#2E6A4F] border-[#2E6A4F] text-white'
                          : 'border-[#C9D7CD] bg-white'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#4F6157]">
                        <span className="font-mono font-semibold text-[#1F5E8E] tabular-nums">
                          {step.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{step.category}</span>
                      </div>
                      <p
                        className={`text-sm font-medium ${
                          done ? 'line-through text-[#6B7E73]' : 'text-[#15221B]'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-[#4F6157]">{step.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Daily Diet Plan & Healthy Recipes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Diet Plan */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-[#EDF3EE]/60 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#2E6A4F]">
              <Utensils className="h-4 w-4" />
              <span>Daily Diet Plan</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#15221B]">
              {profile.goal ? `${profile.goal} Meal Rhythm` : 'Balanced Daily Meal Plan'}
            </h2>
            <p className="mt-1 text-xs text-[#4F6157]">
              Structured timing with whole foods, steady protein, and light evening digestion.
            </p>

            <div className="mt-4 space-y-3">
              {dailyPlan.map((slot) => (
                <div
                  key={slot.meal}
                  className="rounded-xl border border-[#DCE5DD] bg-white p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2E6A4F]">
                      {slot.meal} · <span className="font-mono text-[#4F6157]">{slot.window}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#1F5E8E] font-medium">
                      {slot.calories} kcal
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#15221B]">{slot.suggestion}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onAskAIForRecipe(
                `Create a custom 1-day Indian & global healthy diet plan for my goal (${profile.goal || 'Holistic Balance'}) with exact portions.`
              )
            }
            className="mt-5 w-full rounded-xl bg-[#2E6A4F] py-2.5 text-xs font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
          >
            Ask AI Coach for Custom Meal Plan
          </button>
        </div>

        {/* Healthy Recipes */}
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E8E]">
                <ChefHat className="h-4 w-4" />
                <span>Curated Healthy Recipes</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#15221B]">
                Whole-Food Recipes for Strength &amp; Recovery
              </h2>
            </div>
            <img
              src={RECIPE_IMAGE}
              alt="Healthy quinoa avocado paneer bowl"
              referrerPolicy="no-referrer"
              className="h-14 w-20 rounded-xl object-cover border border-[#DCE5DD] shrink-0"
            />
          </div>

          <div className="divide-y divide-[#EDF3EE]">
            {HEALTHY_RECIPES.map((recipe) => {
              const open = expandedRecipeId === recipe.id;
              return (
                <div key={recipe.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedRecipeId(open ? '' : recipe.id)}
                    className="w-full text-left flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F6157]">
                        <span className="font-semibold text-[#2E6A4F]">{recipe.mealType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{recipe.calories} kcal</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{recipe.proteinGrams}g protein</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="h-3 w-3" /> {recipe.prepMinutes}m
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-[#15221B]">
                        {recipe.title}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-[#1F5E8E] whitespace-nowrap shrink-0 mt-1">
                      {open ? 'Hide' : 'View Recipe'}
                    </span>
                  </button>

                  {open && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#F7F8F4] p-4 border border-[#EDF3EE]">
                      <div>
                        <p className="text-xs font-semibold text-[#15221B]">Ingredients</p>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#4F6157]">
                          {recipe.ingredients.map((ing, i) => (
                            <li key={i}>• {ing}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#15221B]">Preparation</p>
                        <ol className="mt-1.5 space-y-1 text-xs text-[#4F6157]">
                          {recipe.steps.map((step, i) => (
                            <li key={i}>
                              {i + 1}. {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
