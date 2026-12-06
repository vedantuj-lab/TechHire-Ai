import { AppView } from '../types/assessment';

interface TopNavProps {
  currentView: AppView;
  isSignedIn: boolean;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { label: string; view: AppView }[] = [
  { label: 'Tracks', view: 'tracks' },
  { label: 'Paths', view: 'paths' },
  { label: 'Mock Loop', view: 'mock-interview' },
  { label: 'Leaderboard', view: 'leaderboard' },
  { label: 'Trophy Room', view: 'trophy-room' },
];

export function TopNav({ currentView, isSignedIn, onNavigate }: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#0A0F1E]/85 print:hidden">
      <div className="mx-auto flex h-[52px] max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 md:h-16 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded"
        >
          TechHire AI
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-t ${
                  isActive
                    ? 'border-[#7C3AED] text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300 dark:text-[#A3AEC2] dark:hover:text-white dark:hover:border-white/20'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(isSignedIn ? 'profile' : 'auth')}
            className="rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] whitespace-nowrap shrink-0"
          >
            {isSignedIn ? 'Dashboard' : 'Sign In'}
          </button>
        </div>
      </div>
    </header>
  );
}
