import React from 'react';
import {
  Activity,
  Dumbbell,
  Home,
  MessageCircleHeart,
  NotebookPen,
  Utensils,
} from 'lucide-react';
import { AppSection, LanguageMode } from '../types';

interface MobileNavBarProps {
  activeSection: AppSection;
  language: LanguageMode;
  onNavigate: (section: AppSection) => void;
}

export const MobileNavBar: React.FC<MobileNavBarProps> = ({
  activeSection,
  language,
  onNavigate,
}) => {
  const isHi = language === 'hi';
  const tabs: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: isHi ? 'होम' : 'Home', icon: Home },
    { id: 'dashboard', label: isHi ? 'प्रगति' : 'Progress', icon: Activity },
    { id: 'coach', label: isHi ? 'हितैषी' : 'Hitaishi', icon: MessageCircleHeart },
    { id: 'workouts', label: isHi ? 'व्यायाम' : 'Workouts', icon: Dumbbell },
    { id: 'routine', label: isHi ? 'आहार' : 'Diet/Sleep', icon: Utensils },
    { id: 'notes', label: isHi ? 'नोट्स' : 'Notes', icon: NotebookPen },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE5DD] bg-[#F7F8F4]/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-6 h-14 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors ${
                active ? 'text-[#2E6A4F]' : 'text-[#5D7066]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-medium tracking-tight whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
