import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  Award,
  CheckCircle2,
  Droplets,
  LogIn,
  LogOut,
  Moon,
  Sparkles,
  User,
  Watch,
} from 'lucide-react';
import { HITAISHI_PORTRAIT } from '../data/wellnessData';
import {
  AuthUser,
  HealthGoal,
  LanguageMode,
  NoteItem,
  UserProfile,
  WatchMetrics,
} from '../types';
import { GoogleDrivePanel } from './GoogleDrivePanel';

interface ProfileViewProps {
  authUser: AuthUser | null;
  profile: UserProfile;
  language: LanguageMode;
  healthScore: number;
  rewardPoints: number;
  waterGoalMl: number;
  watch: WatchMetrics;
  driveUser: FirebaseUser | null;
  needsDriveAuth: boolean;
  isSigningInDrive: boolean;
  wellnessBackupPayload: Record<string, unknown>;
  notes: NoteItem[];
  onConnectDrive: () => Promise<void>;
  onDisconnectDrive: () => Promise<void>;
  onRestoreBackupData: (backup: Record<string, unknown>) => void;
  onChangeLanguage: (lang: LanguageMode) => void;
  onSaveProfile: (updated: UserProfile, nextWaterGoalMl: number) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onTalkToHitaishi: () => void;
}

const GOALS: HealthGoal[] = [
  'Weight Loss',
  'Muscle & Strength',
  'Yoga & Flexibility',
  'Holistic Balance',
  'Energy & Sleep',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  authUser,
  profile,
  language,
  healthScore,
  rewardPoints,
  waterGoalMl,
  watch,
  driveUser,
  needsDriveAuth,
  isSigningInDrive,
  wellnessBackupPayload,
  notes,
  onConnectDrive,
  onDisconnectDrive,
  onRestoreBackupData,
  onChangeLanguage,
  onSaveProfile,
  onOpenLogin,
  onLogout,
  onTalkToHitaishi,
}) => {
  const isHi = language === 'hi';

  const [name, setName] = useState(profile.name || authUser?.name || '');
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [heightCm, setHeightCm] = useState(profile.heightCm ? String(profile.heightCm) : '');
  const [gender, setGender] = useState<UserProfile['gender']>(profile.gender);
  const [goal, setGoal] = useState<UserProfile['goal']>(profile.goal);
  const [wakeUpTime, setWakeUpTime] = useState(profile.wakeUpTime || '06:30');
  const [bedTime, setBedTime] = useState(profile.bedTime || '22:30');
  const [waterGoal, setWaterGoal] = useState(String(waterGoalMl || 2500));
  const [bio, setBio] = useState(profile.bio || '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(profile.name || authUser?.name || '');
    setAge(profile.age ? String(profile.age) : '');
    setWeightKg(profile.weightKg ? String(profile.weightKg) : '');
    setHeightCm(profile.heightCm ? String(profile.heightCm) : '');
    setGender(profile.gender);
    setGoal(profile.goal);
    setWakeUpTime(profile.wakeUpTime || '06:30');
    setBedTime(profile.bedTime || '22:30');
    setWaterGoal(String(waterGoalMl || 2500));
    setBio(profile.bio || '');
  }, [profile, authUser, waterGoalMl]);

  const weightNum = Number(weightKg);
  const heightNum = Number(heightCm);
  const bmi =
    weightNum > 0 && heightNum > 50
      ? (weightNum / Math.pow(heightNum / 100, 2)).toFixed(1)
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(
      {
        name: name.trim(),
        age: age ? Number(age) : null,
        weightKg: weightKg ? Number(weightKg) : null,
        heightCm: heightCm ? Number(heightCm) : null,
        gender,
        goal,
        wakeUpTime,
        bedTime,
        bio: bio.trim(),
      },
      Math.max(1000, Number(waterGoal) || 2500)
    );
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Account & Wellness Summary Banner */}
      <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EDF3EE] border border-[#C2D8C8] text-[#2E6A4F] font-display text-2xl font-bold">
            {(name || authUser?.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-medium text-[#2E6A4F]">
              {isHi ? 'व्यक्तिगत स्वास्थ्य प्रोफ़ाइल' : 'Personal Wellness Profile'}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#15221B]">
              {name || authUser?.name || (isHi ? 'स्वरोग्य सदस्य' : 'SwaRogya Guest Member')}
            </h2>
            <p className="text-xs text-[#4F6157]">
              {authUser
                ? `${authUser.email} · ${isHi ? 'खाता सिंक सक्रिय' : 'Account Synced'}`
                : isHi
                  ? 'प्रोफ़ाइल सहेजने के लिए कृपया साइन इन करें'
                  : 'Sign in to save your profile permanently across sessions'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] px-4 py-2 text-xs font-medium text-[#4F6157] hover:text-[#15221B] hover:bg-[#EDF3EE] min-h-[40px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isHi ? 'लॉग आउट' : 'Sign Out'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-4 py-2 text-xs font-medium text-white hover:bg-[#184B73] min-h-[40px]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{isHi ? 'साइन इन / खाता बनाएं' : 'Login / Create Account'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Profile Form + Side Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-[#DCE5DD] bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#15221B] flex items-center gap-2">
              <User className="h-4 w-4 text-[#2E6A4F]" />
              <span>{isHi ? 'शारीरिक विवरण और लक्ष्य' : 'Body Metrics & Health Goals'}</span>
            </h3>
            {bmi && (
              <span className="font-mono text-xs tabular-nums text-[#1F5E8E] font-medium">
                BMI: {bmi}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'पूरा नाम' : 'Full Name'}
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Karuna Kourav"
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              />
            </div>

            <div>
              <label htmlFor="prof-gender" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'जेंडर' : 'Gender'}
              </label>
              <select
                id="prof-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as UserProfile['gender'])}
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              >
                <option value="">{isHi ? 'चुनें' : 'Select gender'}</option>
                <option value="Female">{isHi ? 'महिला (Female)' : 'Female'}</option>
                <option value="Male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
                <option value="Non-binary">{isHi ? 'अन्य (Non-binary)' : 'Non-binary'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-age" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'उम्र (वर्ष)' : 'Age (years)'}
              </label>
              <input
                id="prof-age"
                type="number"
                min={10}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="25"
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm font-mono text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'वजन (kg)' : 'Weight (kg)'}
              </label>
              <input
                id="prof-weight"
                type="number"
                min={25}
                max={250}
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="60"
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm font-mono text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              />
            </div>

            <div>
              <label htmlFor="prof-height" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'लंबाई (cm)' : 'Height (cm)'}
              </label>
              <input
                id="prof-height"
                type="number"
                min={100}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="165"
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm font-mono text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              />
            </div>

            <div>
              <label htmlFor="prof-goal" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'स्वास्थ्य लक्ष्य' : 'Current Health Goal'}
              </label>
              <select
                id="prof-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value as HealthGoal | '')}
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              >
                <option value="">{isHi ? 'लक्ष्य चुनें' : 'Select health goal'}</option>
                {GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Schedule & Preferences */}
          <div className="pt-4 border-t border-[#EDF3EE] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prof-bed" className="block text-xs font-medium text-[#15221B] mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5 text-[#1F5E8E]" />
                  {isHi ? 'सोने का समय' : 'Bedtime'}
                </span>
              </label>
              <input
                id="prof-bed"
                type="time"
                value={bedTime}
                onChange={(e) => setBedTime(e.target.value)}
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3 py-2 text-sm font-mono text-[#15221B]"
              />
            </div>

            <div>
              <label htmlFor="prof-wake" className="block text-xs font-medium text-[#15221B] mb-1.5">
                {isHi ? 'जागने का समय' : 'Wake-up Time'}
              </label>
              <input
                id="prof-wake"
                type="time"
                value={wakeUpTime}
                onChange={(e) => setWakeUpTime(e.target.value)}
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3 py-2 text-sm font-mono text-[#15221B]"
              />
            </div>

            <div>
              <label htmlFor="prof-water" className="block text-xs font-medium text-[#15221B] mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-[#1F5E8E]" />
                  {isHi ? 'दैनिक पानी लक्ष्य (ml)' : 'Daily Water Goal (ml)'}
                </span>
              </label>
              <input
                id="prof-water"
                type="number"
                min={1000}
                max={5000}
                step={250}
                value={waterGoal}
                onChange={(e) => setWaterGoal(e.target.value)}
                className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3 py-2 text-sm font-mono text-[#15221B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-[#15221B] mb-1.5">
              {isHi ? 'स्वास्थ्य नोट / प्राथमिकता (जैसे शाकाहारी, पीठ दर्द आदि)' : 'Wellness Focus / Dietary Notes'}
            </label>
            <textarea
              id="prof-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={
                isHi
                  ? 'उदाहरण: शाकाहारी भोजन, सुबह 20 मिनट योग और पीठ की मजबूती...'
                  : 'e.g., Vegetarian diet, morning Surya Namaskar, improving posture...'
              }
              className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3.5 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4F6157]">{isHi ? 'भाषा:' : 'Language:'}</span>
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
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    language === lang.id
                      ? 'bg-[#2E6A4F] text-white'
                      : 'bg-[#F7F8F4] text-[#4F6157] border border-[#DCE5DD]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2E6A4F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isHi ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}</span>
            </button>
          </div>

          {savedNotice && (
            <p className="rounded-xl border border-[#C2D8C8] bg-[#EDF3EE] px-4 py-2.5 text-xs font-medium text-[#2E6A4F]">
              {isHi
                ? 'आपकी प्रोफ़ाइल और हेल्थ स्कोर सफलतापूर्वक अपडेट हो गए हैं।'
                : 'Profile updated and synced with your Health Score & Hitaishi AI.'}
            </p>
          )}
        </form>

        {/* Right Summary Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#DCE5DD] bg-[#EDF3EE]/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#4F6157]">
                {isHi ? 'हेल्थ स्कोर' : 'Health Score'}
              </span>
              <span className="font-display text-2xl font-bold text-[#2E6A4F] tabular-nums">
                {healthScore}/100
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#DCE5DD] pt-3">
              <span className="text-xs font-medium text-[#4F6157] flex items-center gap-1.5">
                <Award className="h-4 w-4 text-[#2E6A4F]" />
                {isHi ? 'रिवॉर्ड पॉइंट्स' : 'Reward Points'}
              </span>
              <span className="font-mono text-sm font-semibold text-[#15221B] tabular-nums">
                {rewardPoints} pts
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#DCE5DD] pt-3">
              <span className="text-xs font-medium text-[#4F6157] flex items-center gap-1.5">
                <Watch className="h-4 w-4 text-[#1F5E8E]" />
                {isHi ? 'स्मार्टवॉच' : 'Smartwatch'}
              </span>
              <span className="text-xs font-medium text-[#15221B]">
                {watch.deviceName}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE5DD] bg-white p-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={HITAISHI_PORTRAIT}
                alt="Hitaishi AI Coach"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover border-2 border-[#2E6A4F]"
              />
              <div>
                <p className="font-display text-sm font-bold text-[#15221B]">
                  {isHi ? 'हितैषी से समीक्षा करवाएं' : 'Review with Hitaishi'}
                </p>
                <p className="text-xs text-[#4F6157]">
                  {isHi ? 'आपकी प्रोफ़ाइल के आधार पर सलाह' : 'Get advice tailored to your profile'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onTalkToHitaishi}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F5E8E] py-2.5 text-xs font-medium text-white hover:bg-[#184B73] transition-colors min-h-[42px]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isHi ? 'हितैषी चैट खोलें' : 'Ask Hitaishi About My Profile'}</span>
            </button>
          </div>
        </div>
      </div>
      {/* Google Drive Backup, Notes & File Vault */}
      <GoogleDrivePanel
        language={language}
        driveUser={driveUser}
        needsDriveAuth={needsDriveAuth}
        isSigningInDrive={isSigningInDrive}
        wellnessBackupPayload={wellnessBackupPayload}
        notes={notes}
        onConnectDrive={onConnectDrive}
        onDisconnectDrive={onDisconnectDrive}
        onRestoreBackupData={onRestoreBackupData}
      />
    </div>
  );
};
