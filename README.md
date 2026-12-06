# TechHire AI

**Tagline:** Experience Realistic Technical Hiring Assessments Inspired by Modern Tech Industry Recruitment Processes

## Project Overview

TechHire AI is a production-ready technical interview preparation, gamified learning, and candidate assessment platform built with React, TypeScript, Tailwind CSS, Chart.js, Framer Motion (`motion/react`), and jsPDF. Every track, question, difficulty tier, scoring formula, XP level, badge rule, certificate credential, and learning path is powered dynamically by structured JavaScript object arrays and persisted locally per user account in browser storage.

## Features

- **Authentication & Multi-Profile Workspace**: Sign Up (Full Name, Email, Username, Password, Confirm Password, Profile Photo Upload, College/Organization, Role: Student/Developer/Professional/Recruiter), Login with Remember Me, Logout, and Reset Password UI simulation with salted SHA-256 credential hashing.
- **User Profile Dashboard**: Personalized hub displaying Profile Info, Current Level & Title, XP Points, Coins, Streak, Leaderboard Rank, Interview Readiness Score, Recent Activity, Skill Progress, Bookmarks, Favorite Questions, and "Continue Where You Left Off" saved draft resumption.
- **15 Role-Calibrated Assessment Tracks & 130+ Technical Questions**: Covering Multiple Choice, Code Understanding, Debugging, Problem Solving, Scenario Based, Behavioral, and System Design items across 4 difficulty tiers (`Easy`, `Intermediate`, `Advanced`, `Expert`).
- **7 Company-Inspired Career Learning Paths**: Structured journeys (Frontend, Backend, Full Stack, React Specialist, AI Engineer, Data Analyst, Cloud Engineer) unlocking new assessments, badges, achievements, and Master Certifications.
- **Complete Gamification Ecosystem**:
  - **10 Levels**: Beginner Coder (Lvl 1) through TechHire Legend (Lvl 10).
  - **XP & Coin Rewards**: Easy (`10 XP`), Intermediate (`25 XP`), Advanced (`50 XP`), Expert (`100 XP`), Completion (`250 XP`), Perfect Score (`500 XP`), Daily Logins (`50–300 XP` + Day 7 Mystery Reward), and Streak Milestones (`+300 XP` at 7 days, `+1,000 XP` at 30 days).
  - **13 Auto-Awarded Badges & Tiered Achievements**: Bronze through Diamond tiers plus Legendary trophies.
  - **Assessment Reward Celebration Screen**: Canvas confetti burst, animated count-ups, level progress bar, and unlocked awards after every submission.
- **TechHire Trophy Room**: Virtual museum exhibiting Earned Certificates, Rare Badges, Legendary Trophies, Milestone Tiers, and Completed Career Paths.
- **Professional Certificates & Verification Portal**: Generates Assessment Completion, Track Completion, Skill Certification, and Achievement Certificates (including 8 Master Certifications) with PDF download (`jsPDF`), Print mode, LinkedIn Share Cards, and public ID verification (`/verify-certificate` view).
- **Social Share Cards**: Generates downloadable 1200×630 PNG social cards and pre-formatted LinkedIn posts for certificates, badges, achievements, and scores.
- **Analytics & Leaderboard**: Chart.js Bar, Radar, Line, and Doughnut charts plus Global, Weekly, Monthly, and All-Time leaderboard rankings across XP, Badges, Achievements, Scores, and Questions Solved.

## Assessment Categories

1. JavaScript
2. React
3. HTML
4. CSS
5. Node.js
6. MongoDB
7. SQL
8. Python
9. Java
10. System Design
11. Data Structures
12. Algorithms
13. Cloud
14. Cyber Security
15. AI

## Question Engine

Questions live inside typed object arrays under `src/data/` (`questionsFrontend.ts`, `questionsBackendData.ts`, `questionsSystemsAi.ts`, and `questions.ts`). Each entry includes `id`, `question`, `codeSnippet` (optional), `options`, `answer`, `category`, `difficulty`, `type`, `companyInspired`, `explanation`, `timeLimit`, and `learningResource`.

## Scoring Logic

- **Point Allocation**: Each correct answer = `1` point; wrong answer = `0`; skipped = `0`.
- **Score Percentage**: `(Correct Answers / Total Questions) * 100`.
- **Weighted Readiness Score**: Uses difficulty weights (`Easy: 1.0`, `Intermediate: 1.25`, `Advanced: 1.5`, `Expert: 1.75`) to compute domain and overall interview readiness.
- **Performance Tiers**:
  - `95–100%`: Interview Ready Elite
  - `85–94%`: Strong Candidate
  - `70–84%`: Job Ready
  - `55–69%`: Developing Skills
  - `Below 55%`: Needs Practice

## Analytics System

Powered by `chart.js` and `react-chartjs-2` (`src/charts/PerformanceCharts.tsx` and `src/pages/AnalyticsPage.tsx`):

- **Bar Chart**: Per-category accuracy percentage.
- **Radar Chart**: Readiness across Frontend, Backend, DSA, Systems & Cloud, and Overall Readiness.
- **Line Chart**: Chronological progression of raw score vs weighted readiness.
- **Doughnut Chart**: Aggregate Correct / Incorrect / Skipped ratio.

## Certificate Generation & Verification

- `src/certificate/CertificateModal.tsx` renders an interactive credential preview with Verification ID, Issue Date, Owner Name, Assessment/Certification Title, Score %, Skill Level, **Download PDF** (`src/utils/certificatePdf.ts`), **Print**, and **LinkedIn Share Card**.
- `src/pages/CertificateVerifyPage.tsx` verifies any Certificate or Assessment ID against the local credential registry (`techhire_certificate_registry_v1`) and displays Owner Name, Issue Date, Score, and Certification Status.

## Local Storage Usage

Managed via `src/utils/auth.ts`, `src/utils/storage.ts`, and `src/hooks/useAuthProgress.ts`:

- `techhire_users_db_v1`: Registered candidate profiles with per-user random salts and SHA-256 password digests.
- `techhire_session_user_id_v1` / `sessionStorage`: Active signed-in session respecting the "Remember Me" setting.
- `techhire_user_progress_v2_<userId>`: Per-user XP, coins, streak state, assessment history, badges, achievements, certificates, completed career paths, saved bookmarks, favorite questions, and in-progress assessment drafts.
- `techhire_certificate_registry_v1`: Global local lookup table for Certificate Verification.
- `techhire_theme_v1`: Dark/Light mode preference.

## Accessibility

- Semantic landmarks (`<header>`, `<main>`, `<aside>`, `<footer>`) and skip-to-content link.
- Keyboard shortcuts inside assessments (`1–4`, arrow keys, `B` bookmark, `S` skip) plus `focus-visible` focus rings.
- ARIA roles (`dialog`, `radiogroup`, `radio`, `aria-live="polite"`) and explicit status labels alongside semantic colors.
- `prefers-reduced-motion` support across CSS transitions, canvas particles, and confetti animations.

## Deployment Guide

```bash
npm install
npm run lint
npm run build
npm run preview
```

Deploy the compiled `dist/` directory to Vercel, Netlify, Cloudflare Pages, or any static/Node host.

## Screenshots

- Authentication & Profile Dashboard (`AuthPage`, `ProfileDashboardPage`)
- Landing Hero & 15-Track Explorer (`LandingPage`, `TracksPage`)
- Company-Inspired Career Paths (`PathsPage`)
- Live Assessment Portal & Reward Celebration (`AssessmentPortalPage`, `RewardCelebrationModal`)
- TechHire Trophy Room & Certificate Verification (`TrophyRoomPage`, `CertificateVerifyPage`)
- Chart.js Analytics & Multi-Timeframe Leaderboard (`AnalyticsPage`, `LeaderboardPage`)

## Future Enhancements

- Timed code-execution sandbox with unit test cases for algorithmic tracks.
- Custom recruiter assessment links and backend database synchronization.
- Spaced-repetition practice deck generated from bookmarked and favorited questions.
