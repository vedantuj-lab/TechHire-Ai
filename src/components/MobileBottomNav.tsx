import { Compass, Home, Trophy, User, Award } from 'lucide-react';
import { AppView } from '../types/assessment';

interface MobileBottomNavProps {
  currentView: AppView;
  isSignedIn: boolean;
  onNavigate: (view: AppView) => void;
}

export function MobileBottomNav({ currentView, isSignedIn, onNavigate }: MobileBottomNavProps) {
  const items: { label: string; view: AppView; icon: typeof Home }[] = [
    { label: 'Home', view: 'landing', icon: Home },
    { label: 'Tracks', view: 'tracks', icon: Compass },
    { label: 'Trophies', view: 'trophy-room', icon: Award },
    { label: 'Board', view: 'leaderboard', icon: Trophy },
    { label: isSignedIn ? 'Profile' : 'Sign In', view: isSignedIn ? 'profile' : 'auth', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 h-14 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0A0F1E]/95 md:hidden print:hidden"
    >
      <div className="grid h-full grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C3AED] ${
                active
                  ? 'text-[#7C3AED] dark:text-[#00E5FF]'
                  : 'text-slate-500 dark:text-[#A3AEC2]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
