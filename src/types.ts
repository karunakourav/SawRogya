export type AppSection =
  | 'overview'
  | 'dashboard'
  | 'coach'
  | 'workouts'
  | 'routine'
  | 'notes'
  | 'profile';

export type LanguageMode = 'en' | 'hi' | 'hinglish';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export type HealthGoal =
  | 'Weight Loss'
  | 'Muscle & Strength'
  | 'Yoga & Flexibility'
  | 'Holistic Balance'
  | 'Energy & Sleep';

export interface UserProfile {
  name: string;
  age: number | null;
  weightKg: number | null;
  heightCm?: number | null;
  gender: 'Female' | 'Male' | 'Non-binary' | '';
  goal: HealthGoal | '';
  wakeUpTime: string; // HH:mm
  bedTime: string; // HH:mm
  bio?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actionTips?: string[];
  scoreSnapshot?: number;
}

export interface InteractionEntry {
  id: string;
  timestamp: string;
  topic: string;
  userPrompt: string;
  coachSummary: string;
  healthScoreAtTime: number;
}

export interface WatchMetrics {
  connected: boolean;
  deviceName: string;
  autoSync: boolean;
  connectionType: 'Bluetooth BLE' | 'Auto-Sync Cloud' | 'Disconnected';
  heartRateBpm: number;
  steps: number;
  stepsGoal: number;
  caloriesBurned: number;
  spo2: number;
  lastSyncedAt: string;
  lastVibrationReason?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  channel: string;
  category: 'Yoga' | 'Gym';
  durationMinutes: number;
  youtubeId: string;
  focus: string;
  isUserAttached?: boolean;
}

export interface ScheduledExercise {
  id: string;
  title: string;
  category: 'Yoga' | 'Gym';
  scheduledTime: string; // HH:mm
  targetMinutes: number;
  completedToday: boolean;
}

export interface WorkoutLog {
  id: string;
  title: string;
  category: 'Yoga' | 'Gym';
  targetMinutes: number;
  actualMinutes: number;
  overtimeMinutes: number;
  pointsEarned: number;
  completedAt: string;
}

export interface WaterAlarmConfig {
  enabled: boolean;
  intervalMinutes: number;
  dailyGoalMl: number;
  consumedMl: number;
  lastDrinkAt: string;
  nextAlarmAt: number; // timestamp ms
}

export interface SleepLog {
  date: string;
  hours: number;
  quality: 'Restful' | 'Moderate' | 'Light';
}

export interface Recipe {
  id: string;
  title: string;
  mealType: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  calories: number;
  proteinGrams: number;
  prepMinutes: number;
  goalFit: string;
  ingredients: string[];
  steps: string[];
}

export interface WeeklyDayStat {
  day: string;
  steps: number;
  workoutMinutes: number;
  sleepHours: number;
  waterLiters: number;
}

export interface WeeklyInsightReport {
  headline: string;
  summary: string;
  trends: string[];
  nextWeekFocus: string;
  generatedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  tag: 'Yoga' | 'Gym' | 'Diet' | 'Health';
  pinned: boolean;
  updatedAt: string;
}
