import React from 'react';
import { AppSection, LanguageMode } from '../types';
import { BRAND_LOGO } from '../data/wellnessData';

interface TopBarProps {
  activeSection: AppSection;
  language: LanguageMode;
  isAuthenticated: boolean;
  onNavigate: (section: AppSection) => void;
  onOpenLogin: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  language,
  isAuthenticated,
  onNavigate,
  onOpenLogin,
}) => {
  const isOverview = activeSection === 'overview';
  const isHi = language === 'hi';

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'overview', label: isHi ? 'मुख्य पृष्ठ' : 'Overview' },
    { id: 'dashboard', label: isHi ? 'डैशबोर्ड' : 'Dashboard' },
    { id: 'coach', label: isHi ? 'हितैषी AI' : 'Hitaishi AI' },
    { id: 'workouts', label: isHi ? 'योग व जिम' : 'Workouts' },
    { id: 'routine', label: isHi ? 'आहार व नींद' : 'Routine & Diet' },
  ];

  const handlePrimaryAction = () => {
    if (!isAuthenticated) {
      onOpenLogin();
      return;
    }
    onNavigate(isOverview ? 'dashboard' : 'coach');
  };

  return (
    <header className="sticky top-0 z-40 h-16 md:h-[72px] border-b border-[#DCE5DD] bg-[#F7F8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Enlarged Single-Line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E6A4F] rounded-xl"
        >
          <img
            src={BRAND_LOGO}
            alt="SwaRogya logo"
            referrerPolicy="no-referrer"
            className="h-11 w-11 md:h-12 md:w-12 rounded-xl object-cover border border-[#DCE5DD] bg-[#E8F2EA]"
          />
          <span className="font-display text-xl font-bold tracking-tight text-[#15221B] whitespace-nowrap shrink-0">
            SwaRogya
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4F6157]">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E6A4F] ${
                  active
                    ? 'text-[#15221B] font-semibold'
                    : 'text-[#4F6157] hover:text-[#15221B]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#2E6A4F]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="rounded-xl bg-[#2E6A4F] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#24553F] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            {!isAuthenticated
              ? isHi
                ? 'लॉगिन / साइन अप'
                : 'Sign In'
              : isOverview
                ? isHi
                  ? 'ऐप खोलें'
                  : 'Open App'
                : isHi
                  ? 'हितैषी से पूछें'
                  : 'Ask Hitaishi'}
          </button>
        </div>
      </div>
    </header>
  );
};
