import React, { useEffect, useRef, useState } from 'react';
import { Globe, Send, UserCheck } from 'lucide-react';
import { HITAISHI_PORTRAIT } from '../data/wellnessData';
import { ChatMessage, HealthGoal, LanguageMode, UserProfile } from '../types';

interface AICoachViewProps {
  profile: UserProfile;
  language: LanguageMode;
  healthScore: number;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onChangeLanguage: (lang: LanguageMode) => void;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onSendMessage: (text: string) => Promise<void>;
  onRetryLastMessage?: () => Promise<void>;
}

const GOALS: HealthGoal[] = [
  'Weight Loss',
  'Muscle & Strength',
  'Yoga & Flexibility',
  'Holistic Balance',
  'Energy & Sleep',
];

const QUICK_PROMPTS_EN = [
  'Calculate my Health Score and build today’s plan',
  'Suggest morning yoga for neck & lower back stiffness',
  'Give me a high-protein vegetarian meal idea',
  'How can I improve my sleep and hydration habits?',
];

const QUICK_PROMPTS_HI = [
  'मेरा हेल्थ स्कोर निकालें और आज का रूटीन बताएं',
  'कमर और गर्दन दर्द के लिए सुबह का योगासन बताएं',
  'प्रोटीन से भरपूर शाकाहारी डाइट प्लान दें',
  'मेरी नींद और पानी पीने की आदत कैसे सुधारें?',
];

const QUICK_PROMPTS_HINGLISH = [
  'Mera Health Score calculate karo aur aaj ka plan do',
  'Morning yoga batao back aur neck stiffness ke liye',
  'High-protein vegetarian diet plan suggest karo',
  'Meri sleep aur water routine kaise improve karu?',
];

export const AICoachView: React.FC<AICoachViewProps> = ({
  profile,
  language,
  healthScore,
  messages,
  isSending,
  error,
  onChangeLanguage,
  onUpdateProfile,
  onSendMessage,
  onRetryLastMessage,
}) => {
  const [input, setInput] = useState('');
  const [ageDraft, setAgeDraft] = useState(profile.age ? String(profile.age) : '');
  const [weightDraft, setWeightDraft] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [genderDraft, setGenderDraft] = useState(profile.gender);
  const [goalDraft, setGoalDraft] = useState(profile.goal);
  const endRef = useRef<HTMLDivElement | null>(null);

  const isHi = language === 'hi';

  useEffect(() => {
    setAgeDraft(profile.age ? String(profile.age) : '');
    setWeightDraft(profile.weightKg ? String(profile.weightKg) : '');
    setGenderDraft(profile.gender);
    setGoalDraft(profile.goal);
  }, [profile.age, profile.weightKg, profile.gender, profile.goal]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const isProfileComplete = Boolean(
    profile.age && profile.weightKg && profile.gender && profile.goal
  );

  const quickPrompts =
    language === 'hi'
      ? QUICK_PROMPTS_HI
      : language === 'hinglish'
        ? QUICK_PROMPTS_HINGLISH
        : QUICK_PROMPTS_EN;

  const handleSaveQuickProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(ageDraft);
    const weightNum = Number(weightDraft);
    if (!ageNum || !weightNum || !genderDraft || !goalDraft) return;

    onUpdateProfile({
      age: ageNum,
      weightKg: weightNum,
      gender: genderDraft,
      goal: goalDraft,
    });

    const msgText =
      language === 'hi'
        ? `नमस्ते हितैषी, मेरी जानकारी: उम्र ${ageNum} वर्ष, वजन ${weightNum} kg, जेंडर ${genderDraft}, और मेरा स्वास्थ्य लक्ष्य ${goalDraft} है। कृपया मेरा हेल्थ स्कोर निकालें और व्यक्तिगत योजना बताएं।`
        : `Hi Hitaishi, here are my details: Age ${ageNum}, Weight ${weightNum} kg, Gender ${genderDraft}, and my current health goal is ${goalDraft}. Please calculate my Health Score and suggest a tailored plan.`;

    await onSendMessage(msgText);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;
    setInput('');
    await onSendMessage(text);
  };

  return (
    <div className="rounded-2xl border border-[#DCE5DD] bg-white flex flex-col overflow-hidden h-[640px] min-h-[460px] max-h-[82vh]">
      {/* Header Bar with Hitaishi Portrait & Language Switcher */}
      <div className="border-b border-[#EDF3EE] px-5 py-4 flex flex-wrap items-center justify-between gap-3 bg-[#F7F8F4]/70">
        <div className="flex items-center gap-3.5">
          <img
            src={HITAISHI_PORTRAIT}
            alt="Hitaishi AI Coach"
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-full object-cover border-2 border-[#2E6A4F]"
          />
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#15221B]">
              {isHi ? 'हितैषी (Hitaishi) — AI स्वास्थ्य कोच' : 'Hitaishi — Your AI Wellness Coach'}
            </h2>
            <p className="text-xs text-[#4F6157]">
              {isProfileComplete
                ? `${isHi ? 'प्रोफ़ाइल' : 'Tailored'}: ${profile.age}y · ${profile.weightKg}kg · ${profile.gender} · ${profile.goal}`
                : isHi
                  ? 'चरण 1: अपने हेल्थ स्कोर के लिए उम्र, वजन, जेंडर और लक्ष्य बताएं'
                  : 'Step 1: Share age, weight, gender & health goal for your Health Score'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Language Switcher for Hitaishi */}
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-[#DCE5DD]">
            <Globe className="h-3.5 w-3.5 text-[#2E6A4F] ml-1.5 mr-0.5" />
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

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
            <span className="text-[#4F6157]">{isHi ? 'स्कोर:' : 'Score:'}</span>
            <span className="font-semibold text-[#2E6A4F] text-sm">{healthScore}/100</span>
          </div>
        </div>
      </div>

      {/* Guided Intake Strip */}
      <form
        onSubmit={handleSaveQuickProfile}
        className="border-b border-[#EDF3EE] bg-[#EDF3EE]/60 px-5 py-3.5"
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[#15221B] flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-[#2E6A4F]" />
            {isProfileComplete
              ? isHi
                ? 'आपकी स्वास्थ्य प्रोफ़ाइल (कभी भी बदलें)'
                : 'Your Health Profile (Edit anytime)'
              : isHi
                ? 'तुरंत हेल्थ स्कोर निकालने के लिए विवरण भरें'
                : 'Quick Profile Intake for Personalized Score'}
          </span>
          <span className="text-[11px] text-[#4F6157]">
            {isHi ? 'या नीचे चैट में लिखें' : 'Or type directly in chat below'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <input
            type="number"
            min={10}
            max={100}
            value={ageDraft}
            onChange={(e) => setAgeDraft(e.target.value)}
            placeholder={isHi ? 'उम्र (वर्ष)' : 'Age (yrs)'}
            aria-label="Age in years"
            className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
          />
          <input
            type="number"
            min={25}
            max={250}
            step="0.5"
            value={weightDraft}
            onChange={(e) => setWeightDraft(e.target.value)}
            placeholder={isHi ? 'वजन (kg)' : 'Weight (kg)'}
            aria-label="Weight in kg"
            className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
          />
          <select
            value={genderDraft}
            onChange={(e) => setGenderDraft(e.target.value as UserProfile['gender'])}
            aria-label="Gender"
            className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
          >
            <option value="">{isHi ? 'जेंडर चुनें' : 'Gender'}</option>
            <option value="Female">{isHi ? 'महिला (Female)' : 'Female'}</option>
            <option value="Male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
            <option value="Non-binary">{isHi ? 'अन्य (Non-binary)' : 'Non-binary'}</option>
          </select>
          <select
            value={goalDraft}
            onChange={(e) => setGoalDraft(e.target.value as HealthGoal | '')}
            aria-label="Health Goal"
            className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
          >
            <option value="">{isHi ? 'स्वास्थ्य लक्ष्य' : 'Health Goal'}</option>
            {GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={isSending || !ageDraft || !weightDraft || !genderDraft || !goalDraft}
            className="col-span-2 sm:col-span-1 rounded-lg bg-[#1F5E8E] px-3 py-2 text-xs font-medium text-white hover:bg-[#184B73] disabled:opacity-50 transition-colors min-h-[38px]"
          >
            {isHi ? 'स्कोर निकालें' : 'Calculate Score'}
          </button>
        </div>
      </form>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 bg-[#F7F8F4]/35">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex items-end gap-2.5 max-w-[90%] sm:max-w-[78%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {!isUser && (
                  <img
                    src={HITAISHI_PORTRAIT}
                    alt="Hitaishi"
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover border border-[#DCE5DD] shrink-0 mb-1"
                  />
                )}
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#2E6A4F] text-white'
                      : 'bg-white border border-[#DCE5DD] text-[#15221B]'
                  }`}
                >
                  {!isUser && (
                    <p className="text-[11px] font-semibold text-[#2E6A4F] mb-1">
                      {isHi ? 'हितैषी' : 'Hitaishi'}
                    </p>
                  )}
                  <p className="whitespace-pre-line">{msg.content}</p>
                  {msg.scoreSnapshot && !isUser && (
                    <p className="mt-2 pt-2 border-t border-[#EDF3EE] text-xs font-mono tabular-nums text-[#2E6A4F]">
                      {isHi ? 'हेल्थ स्कोर' : 'Calculated Health Score'}: {msg.scoreSnapshot}/100
                    </p>
                  )}
                  {msg.actionTips && msg.actionTips.length > 0 && !isUser && (
                    <ul className="mt-2 pt-2 border-t border-[#EDF3EE] space-y-1 text-xs text-[#4F6157]">
                      {msg.actionTips.map((tip, i) => (
                        <li key={i}>• {tip}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <span className="mt-1 px-1 text-[11px] font-mono tabular-nums text-[#6B7E73]">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-2.5">
            <img
              src={HITAISHI_PORTRAIT}
              alt="Hitaishi"
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-full object-cover border border-[#DCE5DD]"
            />
            <div className="rounded-2xl border border-[#DCE5DD] bg-white px-4 py-3 text-xs text-[#4F6157]">
              {isHi
                ? 'हितैषी आपके स्वास्थ्य डेटा का विश्लेषण कर रही हैं...'
                : 'Hitaishi is reviewing your wellness profile...'}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3">
            <span>{error}</span>
            {onRetryLastMessage && !isSending && (
              <button
                type="button"
                onClick={onRetryLastMessage}
                className="rounded-lg border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-800 hover:bg-red-100 shrink-0"
              >
                {isHi ? 'पुनः प्रयास' : 'Retry'}
              </button>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts + Composer */}
      <div className="border-t border-[#EDF3EE] bg-white p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isSending}
              onClick={() => onSendMessage(prompt)}
              className="rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-3 py-1.5 text-xs text-[#4F6157] hover:bg-[#EDF3EE] hover:text-[#15221B] transition-colors text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isHi
                ? 'हितैषी से योग, डाइट, नींद या अपनी किसी भी स्वास्थ्य समस्या के बारे में पूछें...'
                : 'Ask Hitaishi about yoga, workouts, diet, sleep, or share any health concern...'
            }
            className="flex-1 rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-4 py-2.5 text-sm text-[#15221B] placeholder:text-[#6B7E73] focus:outline-2 focus:outline-[#2E6A4F] min-h-[44px]"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E6A4F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#24553F] disabled:opacity-50 transition-colors min-h-[44px] whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{isHi ? 'भेजें' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
