import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import {
  BRAND_LOGO,
  HITAISHI_PORTRAIT,
  LOGIN_SANCTUARY_IMAGE,
} from '../data/wellnessData';
import { AuthUser, LanguageMode } from '../types';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PWAInstallButton } from './PWAInstallButton';
const API_URL = import.meta.env.VITE_API_URL || '';


interface LoginViewProps {
  language: LanguageMode;
  onChangeLanguage: (lang: LanguageMode) => void;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onGoogleSignIn?: () => Promise<void>;
  isGoogleSigningIn?: boolean;
  onBackToWebsite?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  language,
  onChangeLanguage,
  onAuthSuccess,
  onGoogleSignIn,
  isGoogleSigningIn = false,
  onBackToWebsite,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHi = language === 'hi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint = mode === 'login' ? `/api/auth/login` : `/api/auth/register`;
      const body =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/auth/demo`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to launch demo session.');
      }
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#15221B] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-6xl rounded-3xl border border-[#DCE5DD] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
        {/* Left Auth Form Column */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {onBackToWebsite && (
              <button
                type="button"
                onClick={onBackToWebsite}
                className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#4F6157] hover:text-[#15221B] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{isHi ? 'लाइव वेबसाइट पर वापस जाएं' : 'Back to Live Website'}</span>
              </button>
            )}

            {/* Large SWAROGYA Brand + Language Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={BRAND_LOGO}
                  alt="SwaRogya Logo"
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border border-[#DCE5DD] bg-[#E8F2EA]"
                />
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#15221B]">
                    SwaRogya
                  </h1>
                  <p className="text-xs text-[#4F6157]">
                    {isHi ? 'योग, फिटनेस और हितैषी AI कोच' : 'Holistic Yoga, Fitness & Hitaishi AI'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 rounded-xl bg-[#F7F8F4] p-1 border border-[#DCE5DD]">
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
                    onClick={() => onChangeLanguage(lang.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      language === lang.id
                        ? 'bg-[#2E6A4F] text-white'
                        : 'text-[#4F6157] hover:text-[#15221B]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h2 className="font-display text-2xl font-bold text-[#15221B]">
                {mode === 'login'
                  ? isHi
                    ? 'अपने स्वास्थ्य खाते में साइन इन करें'
                    : 'Sign in to your wellness space'
                  : isHi
                    ? 'नया स्वरोग्य खाता बनाएं'
                    : 'Create your SwaRogya account'}
              </h2>
              <p className="mt-1.5 text-sm text-[#4F6157]">
                {isHi
                  ? 'हितैषी AI कोच, स्मार्टवॉच सिंक, योग-जिम वीडियो और दैनिक रूटीन सुरक्षित रूप से सहेजें।'
                  : 'Access your Health Score, Hitaishi AI Coach, smartwatch sync, and daily routine.'}
              </p>
            </div>

            {/* Step-by-Step Login Guide */}
            <div className="mt-5 rounded-2xl border border-[#DCE5DD] bg-[#F7F8F4] p-4 space-y-2">
              <p className="text-xs font-semibold text-[#2E6A4F]">
                {isHi ? 'लॉगिन / खाता बनाने की आसान प्रक्रिया (Step-by-Step):' : 'How to Login or Create Your Account (Step-by-Step):'}
              </p>
              <ol className="space-y-1 text-xs text-[#4F6157] leading-relaxed">
                <li>
                  <strong className="text-[#15221B]">1.</strong>{' '}
                  {isHi
                    ? 'पहली बार आ रहे हैं तो ऊपर "नया खाता" चुनें; पहले से खाता है तो "साइन इन" चुनें।'
                    : 'Choose "Create Account" if you are new, or "Sign In" if you already registered.'}
                </li>
                <li>
                  <strong className="text-[#15221B]">2.</strong>{' '}
                  {isHi ? 'पूरा नाम (Full Name): जैसे ' : 'Full Name (for new account): e.g. '}
                  <span className="font-mono text-[#15221B]">Karuna Kourav</span>
                </li>
                <li>
                  <strong className="text-[#15221B]">3.</strong>{' '}
                  {isHi ? 'जीमेल / ईमेल आईडी (Gmail ID): जैसे ' : 'Gmail / Email ID: e.g. '}
                  <span className="font-mono text-[#15221B]">swarogya@gmail.com</span>
                </li>
                <li>
                  <strong className="text-[#15221B]">4.</strong>{' '}
                  {isHi ? 'पासवर्ड (Password): कम से कम 6 अक्षर, जैसे ' : 'Password (min 6 chars): e.g. '}
                  <span className="font-mono text-[#15221B]">swa@Rogya123</span>
                </li>
              </ol>
            </div>

            {/* Mode Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#EDF3EE] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-lg py-2.5 text-xs sm:text-sm font-medium transition-colors min-h-[40px] ${
                  mode === 'login'
                    ? 'bg-white text-[#15221B] shadow-xs'
                    : 'text-[#4F6157] hover:text-[#15221B]'
                }`}
              >
                {isHi ? 'साइन इन' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`rounded-lg py-2.5 text-xs sm:text-sm font-medium transition-colors min-h-[40px] ${
                  mode === 'register'
                    ? 'bg-white text-[#15221B] shadow-xs'
                    : 'text-[#4F6157] hover:text-[#15221B]'
                }`}
              >
                {isHi ? 'नया खाता' : 'Create Account'}
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-[#15221B] mb-1.5">
                    {isHi ? 'पूरा नाम (Full Name)' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-[#6B7E73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Karuna Kourav"
                      className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] pl-10 pr-4 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F] min-h-[44px]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#15221B] mb-1.5">
                  {isHi ? 'जीमेल / ईमेल आईडी (Gmail ID)' : 'Gmail / Email ID'}
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#6B7E73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="swarogya@gmail.com"
                    className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] pl-10 pr-4 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F] min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#15221B] mb-1.5">
                  {isHi ? 'पासवर्ड (Password)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#6B7E73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="swa@Rogya123"
                    className="w-full rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] pl-10 pr-11 py-2.5 text-sm text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F] min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#4F6157] hover:text-[#15221B]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E6A4F] py-3 text-sm font-medium text-white hover:bg-[#24553F] disabled:opacity-60 transition-colors min-h-[46px]"
              >
                <span>
                  {isSubmitting
                    ? isHi
                      ? 'प्रवेश हो रहा है...'
                      : 'Signing in...'
                    : mode === 'login'
                      ? isHi
                        ? 'साइन इन करें'
                        : 'Sign In to SwaRogya'
                      : isHi
                        ? 'खाता बनाएं और शुरू करें'
                        : 'Create Account & Continue'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Google Sign-In, Demo Member & PWA Install */}
            <div className="mt-5 pt-5 border-t border-[#EDF3EE] space-y-3">
              {onGoogleSignIn && (
                <GoogleSignInButton
                  onClick={onGoogleSignIn}
                  disabled={isSubmitting || isGoogleSigningIn}
                  label={
                    isGoogleSigningIn
                      ? isHi
                        ? 'Google से जुड़ रहा है...'
                        : 'Connecting Google...'
                      : 'Sign in with Google'
                  }
                  className="w-full"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleDemoLogin}
                  className="inline-flex items-center justify-center rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-4 py-2.5 text-xs font-medium text-[#1F5E8E] hover:bg-[#EDF3EE] transition-colors min-h-[42px]"
                >
                  {isHi ? 'डैमो सदस्य के रूप में तुरंत प्रवेश करें' : 'Continue with Demo Member'}
                </button>
                <PWAInstallButton variant="subtle" language={language} />
              </div>
            </div>
          </div>

          <p className="mt-6 text-[11px] text-[#6B7E73]">
            {isHi
              ? 'आपका डेटा आपके खाते से सुरक्षित रूप से जुड़ा रहता है।'
              : 'Your wellness profile, Hitaishi sessions, notes, and reward points stay tied to your account.'}
          </p>
        </div>

        {/* Right Editorial Sanctuary Visual */}
        <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[620px] bg-[#E8F2EA]">
          <img
            src={LOGIN_SANCTUARY_IMAGE}
            alt="Serene SwaRogya wellness sanctuary"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#15221B]/80 via-[#15221B]/20 to-transparent"
          />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-[#F7F8F4]/95 backdrop-blur-md border border-[#DCE5DD] p-5">
            <div className="flex items-center gap-3.5">
              <img
                src={HITAISHI_PORTRAIT}
                alt="Hitaishi AI Wellness Coach"
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full object-cover border-2 border-[#2E6A4F]"
              />
              <div>
                <p className="text-xs font-medium text-[#2E6A4F]">
                  {isHi ? 'आपकी AI स्वास्थ्य मार्गदर्शक' : 'Meet Hitaishi · AI Wellness Guide'}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#15221B] leading-snug">
                  {isHi
                    ? '“नमस्ते! मैं हितैषी हूँ। लॉगिन करें ताकि हम आपका हेल्थ स्कोर, योग-जिम रूटीन और डाइट प्लान साथ शुरू करें।”'
                    : '“Namaste, I’m Hitaishi. Sign in so we can calculate your Health Score and tailor your daily yoga, diet, and sleep plan.”'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
