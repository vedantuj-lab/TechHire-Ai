import {
  AssessmentResult,
  DraftAssessment,
  IssuedCertificate,
  UserProgressState,
} from '../types/assessment';

const THEME_KEY = 'techhire_theme_v1';
const CANDIDATE_NAME_KEY = 'techhire_candidate_name_v1';
const PROGRESS_PREFIX = 'techhire_user_progress_v2_';
const CERT_REGISTRY_KEY = 'techhire_certificate_registry_v1';

export function createEmptyProgress(isSignedInUser = false): UserProgressState {
  return {
    xp: 0,
    coins: 0,
    currentStreak: isSignedInUser ? 1 : 0,
    longestStreak: isSignedInUser ? 1 : 0,
    lastLoginDate: null,
    lastDailyClaimDate: null,
    dailyClaimDay: 0,
    questionsSolvedTotal: 0,
    questionsCorrectTotal: 0,
    results: [],
    badges: isSignedInUser
      ? [{ id: 'first-login', unlockedAt: new Date().toISOString() }]
      : [],
    achievements: [],
    certificates: [],
    completedPathIds: [],
    bookmarkedQuestionIds: [],
    favoriteQuestionIds: [],
    draftAssessment: null,
  };
}

export function loadUserProgress(userId: string, isSignedInUser = false): UserProgressState {
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${userId}`);
    if (!raw) return createEmptyProgress(isSignedInUser);
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyProgress(isSignedInUser),
      ...parsed,
    };
  } catch {
    return createEmptyProgress(isSignedInUser);
  }
}

export function saveUserProgress(userId: string, progress: UserProgressState): void {
  try {
    localStorage.setItem(`${PROGRESS_PREFIX}${userId}`, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearUserProgress(userId: string): void {
  try {
    localStorage.removeItem(`${PROGRESS_PREFIX}${userId}`);
  } catch {
    // Ignore errors
  }
}

export function saveDraftAssessment(userId: string, draft: DraftAssessment | null): void {
  const current = loadUserProgress(userId, userId !== 'guest');
  saveUserProgress(userId, { ...current, draftAssessment: draft });
}

export function registerCertificatesInRegistry(certs: IssuedCertificate[]): void {
  if (certs.length === 0) return;
  try {
    const existing = loadCertificateRegistry();
    const map = new Map<string, IssuedCertificate>();
    for (const c of existing) map.set(c.id.toUpperCase(), c);
    for (const c of certs) map.set(c.id.toUpperCase(), c);
    localStorage.setItem(CERT_REGISTRY_KEY, JSON.stringify(Array.from(map.values())));
  } catch {
    // Ignore storage errors
  }
}

export function loadCertificateRegistry(): IssuedCertificate[] {
  try {
    const raw = localStorage.getItem(CERT_REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function verifyCertificateById(certId: string): IssuedCertificate | null {
  const clean = certId.trim().toUpperCase();
  if (!clean) return null;
  const registry = loadCertificateRegistry();
  return registry.find((c) => c.id.toUpperCase() === clean) || null;
}

export function loadCandidateName(): string {
  try {
    return localStorage.getItem(CANDIDATE_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCandidateName(name: string): void {
  try {
    localStorage.setItem(CANDIDATE_NAME_KEY, name);
  } catch {
    // Ignore errors
  }
}

export function loadThemePreference(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemePreference(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore errors
  }
}

// Keep compatibility helper for extracting all results across all local accounts
export function loadAllResultsAcrossUsers(): AssessmentResult[] {
  try {
    const all: AssessmentResult[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PROGRESS_PREFIX)) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw) as UserProgressState;
          if (Array.isArray(parsed.results)) {
            all.push(...parsed.results);
          }
        }
      }
    }
    return all.sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  } catch {
    return [];
  }
}
