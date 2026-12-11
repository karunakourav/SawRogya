import {
  HealthGoal,
  NoteItem,
  Recipe,
  ScheduledExercise,
  UserProfile,
  VideoItem,
  WeeklyDayStat,
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_swarogya_wellness_1795947000649.jpg';
export const GYM_IMAGE = '/src/assets/images/studio_gym_training_1795947001467.jpg';
export const RECIPE_IMAGE = '/src/assets/images/nourish_diet_bowl_1795947003145.jpg';
export const LOGIN_SANCTUARY_IMAGE = '/src/assets/images/login_wellness_sanctuary_1795948491682.jpg';
export const HITAISHI_PORTRAIT = '/src/assets/images/coach_hitaishi_portrait_1795948491494.jpg';
export const MORNING_BALCONY_IMAGE = '/src/assets/images/morning_pranayama_balcony_1795948492671.jpg';
export const BRAND_LOGO = '/assets/aistudio/SwaRogya_Yog__1__1dc38f0c.png';

export const CURATED_VIDEOS: VideoItem[] = [
  {
    id: 'vid-yoga-1',
    title: '20-Minute Morning Yoga for Full Body Mobility',
    channel: 'Yoga With Adriene',
    category: 'Yoga',
    durationMinutes: 20,
    youtubeId: 'v7AYKMP6rOE',
    focus: 'Spine decompression, breathwork & hip opening',
  },
  {
    id: 'vid-yoga-2',
    title: '10-Minute Morning Sun Salutation Flow',
    channel: 'Yoga With Kassandra',
    category: 'Yoga',
    durationMinutes: 10,
    youtubeId: '4pKly2JojMw',
    focus: 'Wake-up energy & gentle joint warm-up',
  },
  {
    id: 'vid-yoga-3',
    title: '15-Minute Deep Stretch & Posture Reset',
    channel: 'MadFit Yoga & Mobility',
    category: 'Yoga',
    durationMinutes: 15,
    youtubeId: 'g_tea8ZNk5A',
    focus: 'Neck, shoulders & lower-back relief',
  },
  {
    id: 'vid-gym-1',
    title: '25-Minute Full Body Dumbbell Strength Workout',
    channel: 'Caroline Girvan',
    category: 'Gym',
    durationMinutes: 25,
    youtubeId: 'U0bhE67HuDY',
    focus: 'Compound push, pull, squat & core endurance',
  },
  {
    id: 'vid-gym-2',
    title: '20-Minute Zero-Equipment HIIT & Athletic Conditioning',
    channel: 'BullyJuice',
    category: 'Gym',
    durationMinutes: 20,
    youtubeId: 'ml6cT4AZdqI',
    focus: 'Cardio stamina, fat burn & explosive power',
  },
  {
    id: 'vid-gym-3',
    title: '15-Minute Science-Based Core & Ab Strength',
    channel: 'Jeremy Ethier',
    category: 'Gym',
    durationMinutes: 15,
    youtubeId: 'DHD1-2P94DI',
    focus: 'Deep core stability & progressive strength',
  },
];

export const INITIAL_SCHEDULE: ScheduledExercise[] = [
  {
    id: 'sched-1',
    title: 'Morning Surya Namaskar & Breathwork',
    category: 'Yoga',
    scheduledTime: '06:45',
    targetMinutes: 20,
    completedToday: false,
  },
  {
    id: 'sched-2',
    title: 'Strength & Dumbbell Circuit',
    category: 'Gym',
    scheduledTime: '17:30',
    targetMinutes: 25,
    completedToday: false,
  },
  {
    id: 'sched-3',
    title: 'Evening Spine Decompression Stretch',
    category: 'Yoga',
    scheduledTime: '20:30',
    targetMinutes: 15,
    completedToday: false,
  },
];

export const HEALTHY_RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    title: 'Quinoa, Grilled Paneer & Avocado Nourish Bowl',
    mealType: 'Lunch',
    calories: 460,
    proteinGrams: 26,
    prepMinutes: 18,
    goalFit: 'Muscle & Strength / Holistic Balance',
    ingredients: [
      '1/2 cup cooked tri-color quinoa',
      '100g grilled paneer or tofu cubes with turmeric',
      '1/2 sliced ripe avocado & steamed broccoli florets',
      '1 tbsp toasted pumpkin seeds, fresh mint & lemon dressing',
    ],
    steps: [
      'Season paneer cubes with turmeric, cumin, and olive oil; sear until golden.',
      'Arrange warm quinoa in a bowl with steamed broccoli and roasted red onion.',
      'Top with sliced avocado, pumpkin seeds, mint leaves, and lemon-herb dressing.',
    ],
  },
  {
    id: 'rec-2',
    title: 'Savory Moong Dal & Spinach Protein Chilla',
    mealType: 'Breakfast',
    calories: 320,
    proteinGrams: 19,
    prepMinutes: 15,
    goalFit: 'Weight Loss / Energy & Sleep',
    ingredients: [
      '1 cup soaked yellow moong dal, blended smooth',
      '1/2 cup finely chopped spinach, grated ginger & cumin',
      '2 tbsp crumbled low-fat paneer filling',
      'Mint-coriander yogurt chutney on the side',
    ],
    steps: [
      'Blend soaked moong dal with ginger, green chili, and water into a pourable batter.',
      'Fold in chopped spinach and spread thinly on a hot skillet with minimal ghee.',
      'Add paneer stuffing, fold crisp, and serve with fresh mint chutney.',
    ],
  },
  {
    id: 'rec-3',
    title: 'Overnight Chia, Oats & Almond Berry Jar',
    mealType: 'Snack',
    calories: 285,
    proteinGrams: 14,
    prepMinutes: 5,
    goalFit: 'Yoga & Flexibility / Holistic Balance',
    ingredients: [
      '1/3 cup rolled oats & 1 tbsp chia seeds',
      '180ml unsweetened almond or soy milk',
      '1/2 scoop plant/whey protein or Greek yogurt',
      'Blueberries, crushed walnuts & a pinch of cinnamon',
    ],
    steps: [
      'Whisk oats, chia seeds, cinnamon, and milk in a jar; refrigerate overnight.',
      'Top with yogurt, fresh berries, and walnuts before serving.',
    ],
  },
  {
    id: 'rec-4',
    title: 'Warm Roasted Vegetable & Lentil Comfort Soup',
    mealType: 'Dinner',
    calories: 340,
    proteinGrams: 18,
    prepMinutes: 22,
    goalFit: 'Energy & Sleep / Weight Loss',
    ingredients: [
      '1/2 cup red lentils (masoor dal), rinsed',
      '1 cup diced carrots, zucchini & bell peppers',
      '2 cloves garlic, turmeric, black pepper & vegetable broth',
      '1 tsp extra-virgin olive oil & fresh parsley',
    ],
    steps: [
      'Sauté garlic and diced vegetables in olive oil for 3 minutes.',
      'Simmer with red lentils, turmeric, and broth for 15 minutes until tender.',
      'Finish with cracked black pepper and lemon juice for light night digestion.',
    ],
  },
];

export const INITIAL_WEEKLY_DATA: WeeklyDayStat[] = [
  { day: 'Mon', steps: 6840, workoutMinutes: 22, sleepHours: 6.8, waterLiters: 2.1 },
  { day: 'Tue', steps: 8120, workoutMinutes: 30, sleepHours: 7.4, waterLiters: 2.4 },
  { day: 'Wed', steps: 7450, workoutMinutes: 20, sleepHours: 7.1, waterLiters: 2.2 },
  { day: 'Thu', steps: 9280, workoutMinutes: 35, sleepHours: 7.8, waterLiters: 2.7 },
  { day: 'Fri', steps: 8640, workoutMinutes: 28, sleepHours: 7.3, waterLiters: 2.5 },
  { day: 'Sat', steps: 10120, workoutMinutes: 40, sleepHours: 8.1, waterLiters: 2.8 },
  { day: 'Sun', steps: 7890, workoutMinutes: 25, sleepHours: 7.5, waterLiters: 2.3 },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Morning Surya Namaskar Breathing',
    content: 'Felt much lighter after extending today’s yoga session by 5 extra minutes. Keep shoulders relaxed during upward dog.',
    tag: 'Yoga',
    pinned: true,
    updatedAt: 'Today, 07:15 AM',
  },
  {
    id: 'note-2',
    title: 'Post-Workout Hydration Target',
    content: 'Drink 500ml water with electrolytes right after dumbbell circuits to prevent evening fatigue.',
    tag: 'Diet',
    pinned: false,
    updatedAt: 'Yesterday',
  },
];

export function extractYouTubeId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').split('/')[0];
      return id.length >= 6 ? id : null;
    }
    const v = url.searchParams.get('v');
    if (v) return v;
    const parts = url.pathname.split('/').filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

export function calculateHealthScore(params: {
  profile: UserProfile;
  steps: number;
  waterMl: number;
  waterGoalMl: number;
  sleepHours: number;
  workoutMinutesToday: number;
  overrideScore?: number | null;
}): {
  total: number;
  breakdown: { label: string; score: number; max: number }[];
} {
  const { profile, steps, waterMl, waterGoalMl, sleepHours, workoutMinutesToday, overrideScore } = params;

  const profileComplete =
    profile.age && profile.weightKg && profile.gender && profile.goal ? 22 : 12;
  const activityScore = Math.min(28, Math.round((steps / 8500) * 18 + (workoutMinutesToday / 25) * 10));
  const hydrationScore = Math.min(25, Math.round((waterMl / Math.max(1500, waterGoalMl)) * 25));
  const sleepScore =
    sleepHours >= 7 && sleepHours <= 9
      ? 25
      : Math.max(10, Math.round(25 - Math.abs(7.5 - sleepHours) * 4));

  const computed = Math.min(99, Math.max(42, profileComplete + activityScore + hydrationScore + sleepScore));
  const total = overrideScore && overrideScore > 0 ? Math.round((computed + overrideScore) / 2) : computed;

  return {
    total,
    breakdown: [
      { label: 'Profile & Goal Fit', score: profileComplete, max: 22 },
      { label: 'Daily Activity', score: activityScore, max: 28 },
      { label: 'Hydration Balance', score: hydrationScore, max: 25 },
      { label: 'Sleep Recovery', score: sleepScore, max: 25 },
    ],
  };
}

function addMinutesToTime(hhmm: string, deltaMinutes: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 6;
  const m = Number(mStr) || 30;
  const total = (h * 60 + m + deltaMinutes + 1440) % 1440;
  const newH = Math.floor(total / 60);
  const newM = total % 60;
  const period = newH >= 12 ? 'PM' : 'AM';
  const displayH = newH % 12 === 0 ? 12 : newH % 12;
  return `${String(displayH).padStart(2, '0')}:${String(newM).padStart(2, '0')} ${period}`;
}

export interface MorningRoutineStep {
  time: string;
  title: string;
  detail: string;
  category: 'Hydration' | 'Yoga' | 'Fitness' | 'Nutrition';
}

export function buildMorningRoutine(wakeUpTime: string, goal: HealthGoal | ''): MorningRoutineStep[] {
  const focusMove =
    goal === 'Muscle & Strength'
      ? '10m Dynamic Mobility + 20m Strength Circuit'
      : goal === 'Weight Loss'
        ? '20m Sun Salutation & Brisk Fat-Burn Flow'
        : '20m Guided Morning Yoga & Pranayama Breathwork';

  const breakfastFocus =
    goal === 'Muscle & Strength'
      ? 'High-protein Moong Chilla + Sprouts & Almond Shake (30g protein)'
      : 'Warm Oats Chia Jar or Moong Dal Chilla with Mint Chutney';

  return [
    {
      time: addMinutesToTime(wakeUpTime, 0),
      title: 'Wake-Up & Natural Daylight',
      detail: 'Step into morning sunlight for 5 minutes to anchor your circadian rhythm.',
      category: 'Hydration',
    },
    {
      time: addMinutesToTime(wakeUpTime, 10),
      title: '350ml Warm Lemon & Ginger Water',
      detail: 'Kickstarts digestion and logs your first morning hydration glass.',
      category: 'Hydration',
    },
    {
      time: addMinutesToTime(wakeUpTime, 25),
      title: focusMove,
      detail: 'Run your SwaRogya timer—every 5 extra minutes earns +1 Reward Point.',
      category: 'Yoga',
    },
    {
      time: addMinutesToTime(wakeUpTime, 60),
      title: 'Balanced Morning Breakfast',
      detail: breakfastFocus,
      category: 'Nutrition',
    },
  ];
}

export function getDailyDietPlan(goal: HealthGoal | ''): {
  meal: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  window: string;
  suggestion: string;
  calories: number;
}[] {
  if (goal === 'Muscle & Strength') {
    return [
      { meal: 'Breakfast', window: '08:00 AM', suggestion: '2 Moong Dal Paneer Chillas + Handful soaked almonds', calories: 440 },
      { meal: 'Lunch', window: '01:15 PM', suggestion: 'Quinoa, Grilled Paneer & Avocado Bowl + Buttermilk', calories: 560 },
      { meal: 'Snack', window: '05:00 PM', suggestion: 'Overnight Chia Oats Protein Jar + Banana', calories: 340 },
      { meal: 'Dinner', window: '08:15 PM', suggestion: 'Grilled Tofu/Soya Stir-Fry + Lentil Soup & Multigrain Roti', calories: 480 },
    ];
  }
  if (goal === 'Weight Loss') {
    return [
      { meal: 'Breakfast', window: '08:00 AM', suggestion: 'Savory Moong Dal & Spinach Chilla + Green Tea', calories: 320 },
      { meal: 'Lunch', window: '01:00 PM', suggestion: 'Quinoa & Herb Salad Bowl with Light Grilled Paneer', calories: 410 },
      { meal: 'Snack', window: '04:30 PM', suggestion: 'Roasted Makhana + Cucumber Mint Infused Water', calories: 160 },
      { meal: 'Dinner', window: '07:45 PM', suggestion: 'Warm Roasted Vegetable & Red Lentil Soup', calories: 330 },
    ];
  }
  return [
    { meal: 'Breakfast', window: '08:00 AM', suggestion: 'Moong Dal Chilla with Mint Yogurt Chutney', calories: 340 },
    { meal: 'Lunch', window: '01:00 PM', suggestion: 'Quinoa, Grilled Paneer & Avocado Nourish Bowl', calories: 460 },
    { meal: 'Snack', window: '04:45 PM', suggestion: 'Overnight Chia, Oats & Berry Bowl + Herbal Tea', calories: 285 },
    { meal: 'Dinner', window: '08:00 PM', suggestion: 'Warm Roasted Vegetable & Lentil Comfort Soup', calories: 340 },
  ];
}
