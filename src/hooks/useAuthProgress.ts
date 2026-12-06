import { useCallback, useEffect, useState } from 'react';
import {
  AssessmentResult,
  DraftAssessment,
  RewardBreakdown,
  UserAccount,
  UserProgressState,
  UserRole,
} from '../types/assessment';
import {
  clearSession,
  getActiveSessionUser,
  loadAllUsers,
  loginUser,
  registerUser,
  resetUserPassword,
  updateUserAccount,
} from '../utils/auth';
import {
  applyDailyLoginReward,
  canClaimDailyReward,
  processAssessmentCompletion,
} from '../utils/gamification';
import {
  clearUserProgress,
  loadCandidateName,
  loadUserProgress,
  registerCertificatesInRegistry,
  saveCandidateName,
  saveUserProgress,
} from '../utils/storage';

export function useAuthProgress() {
  const [user, setUser] = useState<UserAccount | null>(() => getActiveSessionUser());
  const activeId = user?.id || 'guest';

  const [progress, setProgress] = useState<UserProgressState>(() =>
    loadUserProgress(activeId, Boolean(user))
  );
  const [guestName, setGuestNameState] = useState<string>(() => loadCandidateName());
  const [dailyRewardPromptOpen, setDailyRewardPromptOpen] = useState(false);

  // Reload progress whenever active user changes
  useEffect(() => {
    const id = user?.id || 'guest';
    const loaded = loadUserProgress(id, Boolean(user));
    setProgress(loaded);
    if (user && canClaimDailyReward(loaded)) {
      setDailyRewardPromptOpen(true);
    }
  }, [user]);

  // Persist progress on state updates
  useEffect(() => {
    saveUserProgress(activeId, progress);
  }, [activeId, progress]);

  const setCandidateName = useCallback((name: string) => {
    setGuestNameState(name);
    saveCandidateName(name);
  }, []);

  const signUp = useCallback(
    async (input: {
      fullName: string;
      email: string;
      username: string;
      password: string;
      confirmPassword: string;
      photoDataUrl?: string;
      organization: string;
      role: UserRole;
      rememberMe: boolean;
    }) => {
      const created = await registerUser(input);
      const initialProgress = loadUserProgress(created.id, true);
      saveUserProgress(created.id, initialProgress);
      setUser(created);
      setCandidateName(created.fullName);
      return created;
    },
    [setCandidateName]
  );

  const login = useCallback(
    async (input: { identifier: string; password: string; rememberMe: boolean }) => {
      const logged = await loginUser(input);
      setUser(logged);
      setCandidateName(logged.fullName);
      return logged;
    },
    [setCandidateName]
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setDailyRewardPromptOpen(false);
  }, []);

  const resetPassword = useCallback(
    async (input: { identifier: string; newPassword: string; confirmPassword: string }) => {
      await resetUserPassword(input);
    },
    []
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserAccount, 'fullName' | 'organization' | 'role' | 'photoDataUrl'>>) => {
      if (!user) return;
      const updated = updateUserAccount(user.id, updates);
      if (updated) {
        setUser(updated);
        if (updates.fullName) setCandidateName(updates.fullName);
      }
    },
    [setCandidateName, user]
  );

  const claimDaily = useCallback(() => {
    const outcome = applyDailyLoginReward(progress);
    setProgress(outcome.updatedProgress);
    return outcome;
  }, [progress]);

  const recordAssessment = useCallback(
    (rawResult: AssessmentResult): { enrichedResult: AssessmentResult; reward: RewardBreakdown } => {
      const ownerName = user?.fullName || rawResult.candidateName || guestName || 'Engineering Candidate';

      // Check if user is #1 among local accounts after this run
      const allUsers = loadAllUsers();
      const maxOtherXp = allUsers
        .filter((u) => u.id !== activeId)
        .reduce((max, u) => Math.max(max, loadUserProgress(u.id, true).xp), 0);
      const isTop = progress.xp + 250 >= maxOtherXp;

      const { updatedProgress, enrichedResult, reward } = processAssessmentCompletion({
        userId: activeId,
        ownerName,
        progress,
        result: rawResult,
        isTopLeaderboardUser: isTop,
      });

      registerCertificatesInRegistry(reward.newlyIssuedCertificates);
      setProgress(updatedProgress);
      return { enrichedResult, reward };
    },
    [activeId, guestName, progress, user]
  );

  const saveDraft = useCallback((draft: DraftAssessment | null) => {
    setProgress((prev) => ({ ...prev, draftAssessment: draft }));
  }, []);

  const toggleFavoriteQuestion = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.favoriteQuestionIds.includes(questionId);
      const next = exists
        ? prev.favoriteQuestionIds.filter((id) => id !== questionId)
        : [...prev.favoriteQuestionIds, questionId];
      return { ...prev, favoriteQuestionIds: next };
    });
  }, []);

  const toggleBookmarkQuestion = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedQuestionIds.includes(questionId);
      const next = exists
        ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
        : [...prev.bookmarkedQuestionIds, questionId];
      return { ...prev, bookmarkedQuestionIds: next };
    });
  }, []);

  const resetProgress = useCallback(() => {
    clearUserProgress(activeId);
    setProgress(loadUserProgress(activeId, Boolean(user)));
  }, [activeId, user]);

  return {
    user,
    progress,
    candidateName: user?.fullName || guestName,
    setCandidateName,
    signUp,
    login,
    logout,
    resetPassword,
    updateProfile,
    claimDaily,
    canClaimDaily: canClaimDailyReward(progress),
    dailyRewardPromptOpen,
    setDailyRewardPromptOpen,
    recordAssessment,
    saveDraft,
    toggleFavoriteQuestion,
    toggleBookmarkQuestion,
    resetProgress,
  };
}
