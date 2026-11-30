import React from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  HeartPulse,
  LogIn,
  LogOut,
  Moon,
  Play,
  Smartphone,
  Sparkles,
  Sun,
  User,
  Watch,
} from 'lucide-react';
import { AppSection, AuthUser, LanguageMode, UserProfile, WatchMetrics } from '../types';
import {
  BRAND_LOGO,
  GYM_IMAGE,
  HERO_IMAGE,
  HITAISHI_PORTRAIT,
  MORNING_BALCONY_IMAGE,
  RECIPE_IMAGE,
} from '../data/wellnessData';
import { PWAInstallButton } from './PWAInstallButton';

interface WebsiteOverviewProps {
  authUser: AuthUser | null;
  profile: UserProfile;
  language: LanguageMode;
  healthScore: number;
  rewardPoints: number;
  watch: WatchMetrics;
  onChangeLanguage: (lang: LanguageMode) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onNavigate: (section: AppSection) => void;
}

export const WebsiteOverview: React.FC<WebsiteOverviewProps> = ({
  authUser,
  profile,
  language,
  healthScore,
  rewardPoints,
  watch,
  onChangeLanguage,
  onOpenLogin,
  onLogout,
  onNavigate,
}) => {
  const isHi = language === 'hi';

  return (
    <div className="bg-[#F7F8F4] text-[#15221B]">
      {/* Member & Language Bar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 flex flex-wrap items-center justify-between gap-3">
        {authUser ? (
          <p className="text-xs sm:text-sm text-[#4F6157]">
            {isHi ? 'नमस्ते' : 'Namaste'}{' '}
            <span className="font-semibold text-[#15221B]">
              {(profile.name || authUser.name).trim().split(/\s+/)[0]}
            </span>
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-[#4F6157]">
            {isHi
              ? 'स्वरोग्य लाइव वेलनेस पोर्टल · अपना डेटा सहेजने के लिए लॉगिन करें'
              : 'Live Wellness Portal · Sign in to save your Health Score, notes & routines'}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-[#DCE5DD]">
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिन्दी' },
                { id: 'hinglish', label: 'Hinglish' },
              ] as const
            ).map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onChangeLanguage(lang.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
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
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[36px]"
          >
            <User className="h-3.5 w-3.5 text-[#2E6A4F]" />
            <span>{isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile'}</span>
          </button>

          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#4F6157] hover:text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[36px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isHi ? 'लॉग आउट' : 'Sign Out'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#184B73] transition-colors min-h-[36px]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{isHi ? 'साइन इन / खाता बनाएं' : 'Login / Sign Up'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero Split Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Hero Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              {/* Enlarged Brand Emblem Lockup in Hero */}
              <div className="flex items-center gap-4">
                <img
                  src={BRAND_LOGO}
                  alt="SwaRogya Brand Emblem"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-2xl object-cover border border-[#DCE5DD] bg-[#E8F2EA] shadow-xs"
                />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#2E6A4F]">
                    {isHi ? 'स्वरोग्य · वेबसाइट एवं मोबाइल ऐप' : 'SwaRogya Holistic Health · Website & App'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F6157]">
                    {isHi ? 'हितैषी AI कोच द्वारा संचालित' : 'Guided by Hitaishi AI Coach'}
                  </p>
                </div>
              </div>

              <h1
                className="mt-6 font-display font-bold tracking-tight text-[#15221B] text-balance"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', lineHeight: 1.09 }}
              >
                {isHi
                  ? 'सचेत योग, व्यक्तिगत आहार और स्मार्ट दैनिक संतुलन'
                  : 'Mindful movement, personal nutrition, and smart daily balance'}
              </h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#4F6157]">
                {isHi
                  ? 'हितैषी AI कोच से जुड़ें, अपनी स्मार्टवॉच सिंक करें, योग व जिम वीडियो के साथ अभ्यास करें और अतिरिक्त समय के लिए रिवॉर्ड पॉइंट्स कमाएं।'
                  : 'Meet Hitaishi, your AI wellness guide. Sync live smartwatch telemetry, practice guided yoga and gym videos, earn reward points for extra workout minutes, and wake up to a routine synced to your sleep.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('coach')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2E6A4F] px-6 py-3 text-sm font-medium text-white hover:bg-[#24553F] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>{isHi ? 'हितैषी से बात करें' : 'Talk to Hitaishi AI'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C9D7CD] bg-white px-5 py-3 text-sm font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>{isHi ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}</span>
                </button>
                <PWAInstallButton variant="subtle" language={language} />
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#DCE5DD] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4F6157]">
              <span>{isHi ? 'ऑफ-व्हाइट, सेज ग्रीन और ब्लू डिज़ाइन' : 'Off-white, sage & blue calm workspace'}</span>
              <span aria-hidden="true">·</span>
              <span>{isHi ? 'हिंदी व अंग्रेज़ी AI सहायता' : 'English, Hindi & Hinglish AI'}</span>
              <span aria-hidden="true">·</span>
              <span>{isHi ? 'इंस्टॉलेबल PWA ऐप' : 'Installable on Android, iOS & Desktop'}</span>
            </div>
          </div>

          {/* Right Hero Visual Column */}
          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-[#DCE5DD] bg-[#E8F2EA] min-h-[360px] lg:min-h-[490px]">
            <img
              src={HERO_IMAGE}
              alt="Sunlit SwaRogya yoga and movement studio"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#15221B]/75 via-[#15221B]/20 to-transparent"
            />

            <div className="absolute bottom-5 left-5 right-5 sm:left-6 sm:right-6 rounded-2xl bg-[#F7F8F4]/95 backdrop-blur-md border border-[#DCE5DD] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#4F6157]">
                    {isHi ? 'आपका लाइव हेल्थ स्कोर' : 'Your Live Health Snapshot'}
                  </p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="font-display text-3xl font-bold text-[#15221B] tabular-nums">
                      {healthScore}
                    </span>
                    <span className="text-sm text-[#4F6157]">/ 100</span>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-xs text-[#15221B] tabular-nums">
                  <div>
                    <p className="text-[#4F6157]">{isHi ? 'हृदय गति' : 'Heart Rate'}</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#1F5E8E]">
                      {watch.heartRateBpm} BPM
                    </p>
                  </div>
                  <div>
                    <p className="text-[#4F6157]">{isHi ? 'रिवॉर्ड पॉइंट्स' : 'Reward Wallet'}</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#2E6A4F]">
                      {rewardPoints} pts
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Feature Strip */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('coach')}
            className="text-left rounded-2xl border border-[#DCE5DD] bg-white p-5 hover:border-[#2E6A4F]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-[#2E6A4F]">
              <Sparkles className="h-5 w-5" />
              <span className="text-xs font-mono tabular-nums text-[#4F6157]">01</span>
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-[#15221B]">
              {isHi ? 'हितैषी AI हेल्थ कोच' : 'Hitaishi AI Health Coach'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4F6157]">
              {isHi
                ? 'उम्र, वजन, जेंडर और लक्ष्य जानकर आपका हेल्थ स्कोर और व्यक्तिगत सुझाव देती है।'
                : 'Collects age, weight, gender & goals first to compute your Health Score in Hindi or English.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-left rounded-2xl border border-[#DCE5DD] bg-white p-5 hover:border-[#1F5E8E]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-[#1F5E8E]">
              <Watch className="h-5 w-5" />
              <span className="text-xs font-mono tabular-nums text-[#4F6157]">02</span>
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-[#15221B]">
              {isHi ? 'स्मार्टवॉच सिंक व अलर्ट' : 'Smartwatch Sync & Haptics'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4F6157]">
              {isHi
                ? 'रियल-टाइम स्टेप्स, BPM और व्यायाम के समय स्मार्टवॉच वाइब्रेशन अलर्ट।'
                : 'Auto-syncs steps, BPM & SpO2 with Bluetooth wearable pairing and vibration alerts.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('workouts')}
            className="text-left rounded-2xl border border-[#DCE5DD] bg-white p-5 hover:border-[#2E6A4F]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-[#2E6A4F]">
              <Clock className="h-5 w-5" />
              <span className="text-xs font-mono tabular-nums text-[#4F6157]">03</span>
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-[#15221B]">
              {isHi ? 'ओवरटाइम रिवॉर्ड पॉइंट्स' : 'Overtime Workout Rewards'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4F6157]">
              {isHi
                ? 'तय समय से हर 5 मिनट अतिरिक्त व्यायाम करने पर +1 बोनस पॉइंट जीतें।'
                : 'Earn +1 point for every 5 extra minutes trained past your scheduled workout timer.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="text-left rounded-2xl border border-[#DCE5DD] bg-white p-5 hover:border-[#1F5E8E]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-[#1F5E8E]">
              <Droplets className="h-5 w-5" />
              <span className="text-xs font-mono tabular-nums text-[#4F6157]">04</span>
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-[#15221B]">
              {isHi ? 'पानी अलार्म व मॉर्निंग रूटीन' : 'Water Alarm & Wake Routine'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4F6157]">
              {isHi
                ? 'सही समय पर पानी अलार्म, हेल्दी रेसिपी और जागने के समय के अनुसार सुबह की दिनचर्या।'
                : 'Timed hydration chimes, healthy recipes, and a morning routine synced to your wake-up time.'}
            </p>
          </button>
        </div>
      </section>

      {/* Meet Hitaishi Spotlight Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 border-t border-[#DCE5DD]">
        <div className="rounded-3xl border border-[#DCE5DD] bg-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-square max-w-sm mx-auto rounded-3xl overflow-hidden border border-[#DCE5DD] bg-[#EDF3EE]">
              <img
                src={HITAISHI_PORTRAIT}
                alt="Hitaishi — SwaRogya AI Wellness Coach"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-[#1F5E8E]">
              {isHi ? 'हितैषी AI कोच · हिंदी और अंग्रेज़ी में उपलब्ध' : 'Meet Hitaishi · English, Hindi & Hinglish'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#15221B]">
              {isHi
                ? 'आपकी अपनी स्वास्थ्य सखी जो हर सवाल का व्यक्तिगत समाधान देती है'
                : 'Personal wellness guidance that speaks your language and remembers your progress'}
            </h2>
            <p className="text-sm sm:text-base text-[#4F6157] leading-relaxed">
              {isHi
                ? 'हितैषी सबसे पहले आपकी उम्र, वजन, जेंडर और लक्ष्य समझती है, फिर आपका हेल्थ स्कोर बताकर योग, जिम, नींद और संतुलित आहार के व्यावहारिक उपाय देती है।'
                : 'Hitaishi begins by learning your age, weight, gender, and fitness goals, computes your live Health Score, and saves every consultation in your progress dashboard.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-[#F7F8F4] border border-[#DCE5DD] p-4">
                <p className="text-xs font-semibold text-[#2E6A4F]">Hindi Sample</p>
                <p className="mt-1 text-xs text-[#4F6157]">
                  “मेरा वजन 64 kg और उम्र 26 है, सुबह की थकान दूर करने के लिए योगासन और डाइट बताएं।”
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7F8F4] border border-[#DCE5DD] p-4">
                <p className="text-xs font-semibold text-[#1F5E8E]">English Sample</p>
                <p className="mt-1 text-xs text-[#4F6157]">
                  “Calculate my Health Score and recommend a 20-minute strength and yoga split.”
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('coach')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E6A4F] px-5 py-3 text-sm font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
              >
                <span>{isHi ? 'हितैषी से परामर्श लें' : 'Chat with Hitaishi Now'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Feature Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 border-t border-[#DCE5DD]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1F5E8E]">
              {isHi ? 'संपूर्ण स्वास्थ्य मंच' : 'Integrated Wellness Architecture'}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#15221B]">
              {isHi
                ? 'योग, जिम, पोषण, नींद और नोट्स के लिए एक शांत स्थान'
                : 'One calm workspace for training, nutrition, sleep, and reflection'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-sm font-medium text-[#2E6A4F] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            {isHi ? 'पूरा डैशबोर्ड देखें →' : 'Open Full Dashboard →'}
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Yoga & Gym Video Studio Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EDF3EE] relative">
              <img
                src={GYM_IMAGE}
                alt="Boutique gym and mobility studio"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#15221B]/65 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-xs text-white/85">
                    {isHi ? 'यूट्यूब चैनल + आपके अपने वीडियो' : 'Curated Channels + Your Uploads'}
                  </p>
                  <h3 className="font-display text-xl font-semibold">
                    {isHi ? 'योग व जिम वीडियो स्टूडियो और टाइमर' : 'Yoga & Gym Video Studio with Interval Timer'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('workouts')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#15221B] hover:bg-[#EDF3EE] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{isHi ? 'स्टूडियो खोलें' : 'Open Studio'}</span>
                </button>
              </div>
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#4F6157] leading-relaxed">
                {isHi
                  ? 'प्रशिक्षित योग और जिम कोच के साथ अभ्यास करें, अपने पसंदीदा यूट्यूब वीडियो जोड़ें और अतिरिक्त समय पर रिवॉर्ड पॉइंट्स पाएं।'
                  : 'Practice alongside vetted yoga and strength coaches, attach your own YouTube links, and log extra minutes for bonus reward points.'}
              </p>
              <span className="text-xs font-mono tabular-nums text-[#2E6A4F] whitespace-nowrap shrink-0">
                6 Curated + Custom Links
              </span>
            </div>
          </div>

          {/* Diet, Water Alarm & Sleep Card */}
          <div className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-[#EDF3EE] overflow-hidden flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCE5DD]">
              <img
                src={RECIPE_IMAGE}
                alt="Healthy quinoa paneer avocado bowl"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 text-xs text-[#1F5E8E]">
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5" /> {isHi ? 'नींद शेड्यूल' : 'Sleep Schedule'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5" /> {isHi ? 'पानी अलार्म' : 'Water Alarm'}
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#15221B]">
                {isHi ? 'दैनिक डाइट प्लान और हेल्दी रेसिपी' : 'Daily Diet Plans & Healthy Recipes'}
              </h3>
              <p className="mt-2 text-sm text-[#4F6157] leading-relaxed">
                {isHi
                  ? 'आपके लक्ष्य के अनुसार संतुलित भोजन, पानी पीने के अलार्म और आपकी नींद के अनुसार सुबह का रूटीन।'
                  : 'Nutritious recipes matched to your health goal, paired with automated hydration alarms and a wake-up checklist aligned to your sleep window.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1F5E8E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#184B73] transition-colors min-h-[44px]"
              >
                <span>{isHi ? 'रेसिपी व अलार्म देखें' : 'View Recipes & Alarms'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Morning Sanctuary Full-Width Editorial Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="relative rounded-3xl overflow-hidden border border-[#DCE5DD] min-h-[320px] flex items-end">
          <img
            src={MORNING_BALCONY_IMAGE}
            alt="Morning pranayama and sunrise wellness routine"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#15221B]/85 via-[#15221B]/50 to-transparent"
          />
          <div className="relative z-10 p-6 sm:p-10 max-w-2xl text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CFE4D5]">
              <Sun className="h-4 w-4" />
              <span>{isHi ? 'प्रातःकालीन दिनचर्या · जाग्रत समय सिंक' : 'Morning Circadian Sync'}</span>
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold leading-tight">
              {isHi
                ? 'जब आप जागें, आपका पूरा मॉर्निंग रूटीन तैयार मिले'
                : 'Wake up to your complete morning routine, timed to your sleep schedule'}
            </h2>
            <p className="mt-2 text-sm text-white/85 leading-relaxed">
              {isHi
                ? 'गुनगुना पानी, सूर्य नमस्कार, संतुलित नाश्ता और व्यक्तिगत नोट्स — सब कुछ एक साथ।'
                : 'From warm lemon water and morning pranayama to balanced breakfast and your personal wellness notes column.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[42px]"
              >
                {isHi ? 'मेरा मॉर्निंग रूटीन देखें' : 'Customize Morning Routine'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="rounded-xl border border-white/40 bg-white/15 backdrop-blur-sm px-5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-white/25 transition-colors min-h-[42px]"
              >
                {isHi ? 'साप्ताहिक ट्रेंड्स' : 'Weekly Fitness Trends'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Progress, Weekly Trends & Notes Preview Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 border-t border-[#DCE5DD]">
        <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-xs text-[#2E6A4F] font-medium">
              <HeartPulse className="h-4 w-4" />
              <span>
                {isHi
                  ? 'प्रगति ट्रैकिंग · हितैषी इतिहास · नोट्स कॉलम'
                  : 'Continuous Progress · Hitaishi History · Personal Notes'}
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#15221B]">
              {isHi
                ? 'हर बातचीत, साप्ताहिक विश्लेषण और आपके नोट्स एक स्थान पर'
                : 'Every Hitaishi consultation, weekly trend, and wellness note saved in one place'}
            </h2>
            <p className="mt-2 text-sm text-[#4F6157] leading-relaxed">
              {isHi
                ? 'डैशबोर्ड में अपने पूरे संवाद का इतिहास देखें, AI से साप्ताहिक रिपोर्ट बनवाएं और नोट्स कॉलम में अपने अनुभव लिखें।'
                : 'Review your full Hitaishi conversation history, generate weekly fitness trend insights from your smartwatch and sleep logs, and keep daily reflections in the dedicated Notes column.'}
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2E6A4F] px-5 py-3 text-sm font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
            >
              <Activity className="h-4 w-4" />
              <span>{isHi ? 'प्रगति डैशबोर्ड' : 'Progress Dashboard'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('coach')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-5 py-3 text-sm font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors min-h-[44px]"
            >
              <span>{isHi ? 'हितैषी से बात करें' : 'Talk to Hitaishi'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* SwaRogya Installable Mobile & Desktop App Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 border-t border-[#DCE5DD]">
        <div className="rounded-3xl border border-[#C2D8C8] bg-[#EDF3EE]/80 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6A4F]">
              <Smartphone className="h-4 w-4" />
              <span>
                {isHi
                  ? 'SwaRogya मोबाइल व डेस्कटॉप ऐप (PWA)'
                  : 'SwaRogya Mobile & Desktop App (Installable PWA)'}
              </span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#15221B]">
              {isHi
                ? 'सीधे अपने Android, iPhone या लैपटॉप पर SwaRogya ऐप इंस्टॉल करें'
                : 'Install SwaRogya directly as a mobile & desktop app — ready offline'}
            </h2>
            <p className="text-sm sm:text-base text-[#4F6157] leading-relaxed">
              {isHi
                ? 'कोई अलग Play Store डाउनलोड की ज़रूरत नहीं। ऐप इंस्टॉल करते ही यह आपके फ़ोन की होम स्क्रीन से सीधे डैशबोर्ड, हितैषी AI कोच, वर्कआउट टाइमर और पानी अलार्म के साथ खुलता है।'
                : 'No separate store download needed. Installing SwaRogya places the app icon right on your home screen, launches directly into your Dashboard, caches routines offline, and connects to your smartwatch.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-[#15221B]">
              <div className="flex items-center gap-2 rounded-xl bg-white border border-[#DCE5DD] px-3.5 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#2E6A4F] shrink-0" />
                <span>{isHi ? 'होम स्क्रीन आइकन व फुल-स्क्रीन ऐप' : 'Home screen icon & standalone mode'}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white border border-[#DCE5DD] px-3.5 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#1F5E8E] shrink-0" />
                <span>{isHi ? 'ऑफ़लाइन टाइमर व स्मार्टवॉच वाइब्रेशन' : 'Offline workout timers & watch haptics'}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <PWAInstallButton variant="primary" language={language} />
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9D7CD] bg-white px-5 py-2.5 text-sm font-medium text-[#15221B] hover:bg-[#F7F8F4] transition-colors min-h-[44px]"
              >
                <span>{isHi ? 'अभी ऐप मोड खोलें' : 'Launch App Mode Now'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile App Screen Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[300px] rounded-[2rem] border-4 border-[#15221B] bg-[#F7F8F4] p-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#DCE5DD]">
                <div className="flex items-center gap-2">
                  <img
                    src={BRAND_LOGO}
                    alt="SwaRogya App Icon"
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 rounded-lg object-cover border border-[#DCE5DD]"
                  />
                  <div>
                    <p className="font-display text-xs font-bold text-[#15221B]">SwaRogya App</p>
                    <p className="text-[10px] text-[#2E6A4F]">Standalone Mobile Mode</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1F5E8E] tabular-nums">
                  {healthScore}/100
                </span>
              </div>

              <div className="py-3 space-y-2.5">
                <div className="rounded-xl bg-white border border-[#DCE5DD] p-3">
                  <p className="text-[10px] font-medium text-[#4F6157]">Hitaishi AI Coach</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#15221B]">
                    {isHi ? 'प्रोफ़ाइल, स्कोर व योग सलाह तैयार' : 'Personal score & yoga tips ready'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-[#E4EFE7] p-2.5">
                    <p className="text-[10px] text-[#4F6157]">Overtime Pts</p>
                    <p className="font-mono text-sm font-bold text-[#2E6A4F] tabular-nums">
                      {rewardPoints} pts
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#E6F0F7] p-2.5">
                    <p className="text-[10px] text-[#4F6157]">Watch Sync</p>
                    <p className="font-mono text-sm font-bold text-[#1F5E8E] tabular-nums">
                      {watch.heartRateBpm} BPM
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-1 pt-2.5 border-t border-[#DCE5DD] grid grid-cols-4 gap-1 text-center text-[9px] font-medium text-[#4F6157]">
                <span className="text-[#2E6A4F] font-semibold">Progress</span>
                <span>Hitaishi</span>
                <span>Workouts</span>
                <span>Notes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer with Larger Logo */}
      <footer className="border-t border-[#DCE5DD] bg-[#EDF3EE]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={BRAND_LOGO}
              alt="SwaRogya mark"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover border border-[#DCE5DD] bg-[#E8F2EA]"
            />
            <div>
              <p className="font-display text-base font-bold text-[#15221B]">SwaRogya</p>
              <p className="text-xs text-[#4F6157]">
                {isHi
                  ? 'योग, फिटनेस और हितैषी AI स्वास्थ्य साथी'
                  : 'Holistic Fitness, Yoga & Hitaishi AI Wellness Companion'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#4F6157]">
            <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#15221B]">
              {isHi ? 'डैशबोर्ड' : 'Dashboard'}
            </button>
            <button type="button" onClick={() => onNavigate('coach')} className="hover:text-[#15221B]">
              {isHi ? 'हितैषी AI' : 'Hitaishi AI'}
            </button>
            <button type="button" onClick={() => onNavigate('workouts')} className="hover:text-[#15221B]">
              {isHi ? 'योग व जिम' : 'Yoga & Gym'}
            </button>
            <button type="button" onClick={() => onNavigate('routine')} className="hover:text-[#15221B]">
              {isHi ? 'आहार व अलार्म' : 'Diet & Alarms'}
            </button>
            <span>© {new Date().getFullYear()} SwaRogya</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
