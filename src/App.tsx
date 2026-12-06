import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { DailyRewardModal } from './components/DailyRewardModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { RewardCelebrationModal } from './components/RewardCelebrationModal';
import { SharePayload, SocialShareModal } from './components/SocialShareModal';
import { TopNav } from './components/TopNav';
import { getQuestionsForTrack, QUESTION_BANK } from './data/questions';
import { useAuthProgress } from './hooks/useAuthProgress';
import { useTheme } from './hooks/useTheme';
import { AssessmentPortalPage } from './pages/AssessmentPortalPage';
import { AuthPage } from './pages/AuthPage';
import { CertificateVerifyPage } from './pages/CertificateVerifyPage';
import { InstructionsPage } from './pages/InstructionsPage';
import { LandingPage } from './pages/LandingPage';
import { MockInterviewPage } from './pages/MockInterviewPage';
import { PathsPage } from './pages/PathsPage';
import { ProfileDashboardPage } from './pages/ProfileDashboardPage';
import { ResultsPage } from './pages/ResultsPage';
import { ReviewPage } from './pages/ReviewPage';
import { TracksPage } from './pages/TracksPage';
import { TrophyRoomPage } from './pages/TrophyRoomPage';
import {
  AppView,
  AssessmentResult,
  AssessmentTrack,
  DifficultyLevel,
  DraftAssessment,
  IssuedCertificate,
  MockInterviewConfig,
  Question,
  RewardBreakdown,
} from './types/assessment';
import { loadAllUsers } from './utils/auth';
import { loadUserProgress } from './utils/storage';

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const LeaderboardPage = lazy(() =>
  import('./leaderboard/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const CertificateModal = lazy(() =>
  import('./certificate/CertificateModal').then((m) => ({ default: m.CertificateModal }))
);

interface ActiveSession {
  candidateName: string;
  trackId: string;
  trackName: string;
  difficultyFilter: DifficultyLevel | 'All';
  isMockInterview: boolean;
  mockDurationMins?: number;
  questions: Question[];
  totalSecondsAllocated: number;
  draft?: DraftAssessment | null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    progress,
    candidateName,
    setCandidateName,
    signUp,
    login,
    logout,
    resetPassword,
    updateProfile,
    claimDaily,
    canClaimDaily,
    dailyRewardPromptOpen,
    setDailyRewardPromptOpen,
    recordAssessment,
    saveDraft,
    toggleFavoriteQuestion,
    resetProgress,
  } = useAuthProgress();

  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedTrack, setSelectedTrack] = useState<AssessmentTrack | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [latestResult, setLatestResult] = useState<AssessmentResult | null>(null);
  const [rewardState, setRewardState] = useState<RewardBreakdown | null>(null);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);

  const [certificateModalResult, setCertificateModalResult] = useState<AssessmentResult | null>(
    null
  );
  const [certificateModalObj, setCertificateModalObj] = useState<IssuedCertificate | null>(null);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [verifyQueryId, setVerifyQueryId] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  const leaderboardRank = useMemo(() => {
    if (!user) return null;
    const users = loadAllUsers();
    const ranked = users
      .map((u) => ({ id: u.id, xp: loadUserProgress(u.id, true).xp }))
      .sort((a, b) => b.xp - a.xp);
    const idx = ranked.findIndex((r) => r.id === user.id);
    return idx >= 0 ? idx + 1 : null;
  }, [user, progress.xp]);

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
  };

  const handleSelectTrack = (track: AssessmentTrack) => {
    setSelectedTrack(track);
    setCurrentView('instructions');
  };

  const handleStartTrackAssessment = (config: {
    candidateName: string;
    difficulty: DifficultyLevel | 'All';
    questionLimit: number;
  }) => {
    if (!selectedTrack) return;
    setCandidateName(config.candidateName);
    const questions = getQuestionsForTrack(
      selectedTrack.categories,
      config.difficulty,
      config.questionLimit
    );
    const totalSecondsAllocated = questions.reduce((sum, q) => sum + q.timeLimit, 0);

    setActiveSession({
      candidateName: config.candidateName,
      trackId: selectedTrack.id,
      trackName: selectedTrack.name,
      difficultyFilter: config.difficulty,
      isMockInterview: false,
      questions,
      totalSecondsAllocated: Math.max(300, totalSecondsAllocated),
      draft: null,
    });
    setCurrentView('assessment');
  };

  const handleStartMockInterview = (config: MockInterviewConfig, name: string) => {
    setCandidateName(name);
    const questions = getQuestionsForTrack(config.categories, 'All', config.questionCount);
    setActiveSession({
      candidateName: name,
      trackId: config.id,
      trackName: config.title,
      difficultyFilter: 'All',
      isMockInterview: true,
      mockDurationMins: config.durationMins,
      questions,
      totalSecondsAllocated: config.durationMins * 60,
      draft: null,
    });
    setCurrentView('assessment');
  };

  const handleResumeDraft = () => {
    const draft = progress.draftAssessment;
    if (!draft) return;
    setActiveSession({
      candidateName: candidateName || 'Engineering Candidate',
      trackId: draft.trackId,
      trackName: draft.trackName,
      difficultyFilter: draft.difficultyFilter,
      isMockInterview: draft.isMockInterview,
      mockDurationMins: draft.mockDurationMins,
      questions: draft.questions,
      totalSecondsAllocated: draft.totalSecondsAllocated,
      draft,
    });
    setCurrentView('assessment');
  };

  const handleCompleteAssessment = (rawResult: AssessmentResult) => {
    const { enrichedResult, reward } = recordAssessment(rawResult);
    setLatestResult(enrichedResult);
    setRewardState(reward);
    setRewardModalOpen(true);
    setActiveSession(null);
    setCurrentView('results');
  };

  const isAssessmentActive = currentView === 'assessment';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0A0F1E] dark:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#7C3AED] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <TopNav
        currentView={currentView}
        isSignedIn={Boolean(user)}
        onNavigate={handleNavigate}
      />

      <main id="main-content" className={`flex-1 ${!isAssessmentActive ? 'pb-16 md:pb-0' : ''}`}>
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
              <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111827]" />
            </div>
          }
        >
          {currentView === 'landing' && (
            <LandingPage
              theme={theme}
              isSignedIn={Boolean(user)}
              userName={user?.fullName}
              draftAssessment={progress.draftAssessment}
              onToggleTheme={toggleTheme}
              onNavigate={handleNavigate}
              onSelectTrack={handleSelectTrack}
              onResumeDraft={handleResumeDraft}
              totalQuestionsCount={QUESTION_BANK.length}
              completedCount={progress.results.length}
            />
          )}

          {currentView === 'auth' && (
            <AuthPage
              onLogin={login}
              onSignUp={signUp}
              onResetPassword={resetPassword}
              onSuccessNavigate={() => handleNavigate('profile')}
            />
          )}

          {currentView === 'profile' && user && (
            <ProfileDashboardPage
              user={user}
              progress={progress}
              leaderboardRank={leaderboardRank}
              canClaimDaily={canClaimDaily}
              onOpenDailyModal={() => setDailyRewardPromptOpen(true)}
              onUpdateProfile={updateProfile}
              onLogout={() => {
                logout();
                handleNavigate('landing');
              }}
              onResumeDraft={handleResumeDraft}
              onDiscardDraft={() => saveDraft(null)}
              onInspectResult={(res) => {
                setLatestResult(res);
                handleNavigate('results');
              }}
              onOpenCertificate={(cert) => {
                setCertificateModalResult(null);
                setCertificateModalObj(cert);
              }}
              onShare={(payload) => setSharePayload(payload)}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'profile' && !user && (
            <AuthPage
              onLogin={login}
              onSignUp={signUp}
              onResetPassword={resetPassword}
              onSuccessNavigate={() => handleNavigate('profile')}
            />
          )}

          {currentView === 'tracks' && <TracksPage onSelectTrack={handleSelectTrack} />}

          {currentView === 'paths' && (
            <PathsPage progress={progress} onSelectTrack={handleSelectTrack} />
          )}

          {currentView === 'instructions' && selectedTrack && (
            <InstructionsPage
              track={selectedTrack}
              initialCandidateName={candidateName}
              onBack={() => handleNavigate('tracks')}
              onStart={handleStartTrackAssessment}
            />
          )}

          {currentView === 'mock-interview' && (
            <MockInterviewPage
              initialCandidateName={candidateName}
              onStartMock={handleStartMockInterview}
            />
          )}

          {currentView === 'assessment' && activeSession && (
            <AssessmentPortalPage
              candidateName={activeSession.candidateName}
              trackId={activeSession.trackId}
              trackName={activeSession.trackName}
              difficultyFilter={activeSession.difficultyFilter}
              isMockInterview={activeSession.isMockInterview}
              mockDurationMins={activeSession.mockDurationMins}
              questions={activeSession.questions}
              totalSecondsAllocated={activeSession.totalSecondsAllocated}
              initialDraft={activeSession.draft}
              savedFavorites={progress.favoriteQuestionIds}
              onToggleFavorite={toggleFavoriteQuestion}
              onSaveDraft={saveDraft}
              onComplete={handleCompleteAssessment}
              onExit={() => {
                setActiveSession(null);
                handleNavigate(user ? 'profile' : 'tracks');
              }}
            />
          )}

          {currentView === 'results' && latestResult && (
            <ResultsPage
              result={latestResult}
              allResults={progress.results}
              newlyUnlockedIds={
                rewardState?.newlyUnlockedAchievements.map((a) => a.id) || []
              }
              onReviewQuestions={() => handleNavigate('review')}
              onOpenCertificate={() => {
                setCertificateModalObj(null);
                setCertificateModalResult(latestResult);
              }}
              onShareScore={(payload) => setSharePayload(payload)}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'review' && latestResult && (
            <ReviewPage
              result={latestResult}
              favoriteIds={progress.favoriteQuestionIds}
              onToggleFavorite={toggleFavoriteQuestion}
              onBack={() => handleNavigate('results')}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsPage
              results={progress.results}
              achievements={progress.achievements}
              theme={theme}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'leaderboard' && (
            <LeaderboardPage
              currentUserResults={progress.results}
              currentUserId={user?.id || 'guest'}
              onInspectResult={(res) => {
                setLatestResult(res);
                handleNavigate('results');
              }}
              onOpenCertificate={(res) => {
                setCertificateModalObj(null);
                setCertificateModalResult(res);
              }}
              onResetHistory={resetProgress}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'trophy-room' && (
            <TrophyRoomPage
              ownerName={candidateName || 'Engineering Candidate'}
              progress={progress}
              onOpenCertificate={(cert) => {
                setCertificateModalResult(null);
                setCertificateModalObj(cert);
              }}
              onShare={(payload) => setSharePayload(payload)}
            />
          )}

          {currentView === 'verify-certificate' && (
            <CertificateVerifyPage
              initialQueryId={verifyQueryId}
              userCertificates={progress.certificates}
            />
          )}
        </Suspense>
      </main>

      {!isAssessmentActive && (
        <footer className="border-t border-slate-200 bg-white dark:border-white/10 dark:bg-[#0A0F1E] pb-16 md:pb-0 print:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:text-[#A3AEC2]">
            <div>
              <span className="font-display font-semibold text-slate-900 dark:text-white">
                TechHire AI
              </span>{' '}
              · Realistic Technical Hiring Assessments & Career Credentials
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleNavigate('tracks')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Tracks
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('paths')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Career Paths
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('analytics')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Analytics
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('verify-certificate')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Verify Certificate
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('trophy-room')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Trophy Room
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#111827]"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </footer>
      )}

      {!isAssessmentActive && (
        <MobileBottomNav
          currentView={currentView}
          isSignedIn={Boolean(user)}
          onNavigate={handleNavigate}
        />
      )}

      {/* Daily Streak Modal */}
      <DailyRewardModal
        isOpen={dailyRewardPromptOpen && Boolean(user)}
        progress={progress}
        canClaim={canClaimDaily}
        onClaim={claimDaily}
        onClose={() => setDailyRewardPromptOpen(false)}
      />

      {/* Post-Assessment Reward Celebration Modal */}
      {latestResult && rewardState && (
        <RewardCelebrationModal
          isOpen={rewardModalOpen}
          result={latestResult}
          reward={rewardState}
          currentTotalXp={progress.xp}
          onClose={() => setRewardModalOpen(false)}
        />
      )}

      {/* Certificate Modal */}
      <Suspense fallback={null}>
        <CertificateModal
          result={certificateModalResult}
          certificate={certificateModalObj}
          onShare={(cert) =>
            setSharePayload({
              kind: 'Certificate',
              title: cert.title,
              subtitle: cert.certificateType,
              metricLabel: 'Verified Score',
              metricValue: `${cert.completionScore}% · ${cert.skillLevel}`,
              ownerName: cert.ownerName,
              verificationId: cert.id,
            })
          }
          onVerify={(certId) => {
            setVerifyQueryId(certId);
            handleNavigate('verify-certificate');
          }}
          onClose={() => {
            setCertificateModalResult(null);
            setCertificateModalObj(null);
          }}
        />
      </Suspense>

      {/* Social Share Card Modal */}
      <SocialShareModal payload={sharePayload} onClose={() => setSharePayload(null)} />
    </div>
  );
}
