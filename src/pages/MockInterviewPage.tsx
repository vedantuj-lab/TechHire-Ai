import { useState } from 'react';
import { Clock, ShieldAlert } from 'lucide-react';
import { MOCK_INTERVIEW_CONFIGS } from '../data/tracks';
import { MockInterviewConfig } from '../types/assessment';

interface MockInterviewPageProps {
  initialCandidateName: string;
  onStartMock: (config: MockInterviewConfig, candidateName: string) => void;
}

export function MockInterviewPage({
  initialCandidateName,
  onStartMock,
}: MockInterviewPageProps) {
  const [candidateName, setCandidateName] = useState(initialCandidateName);
  const [error, setError] = useState('');

  const handleLaunch = (config: MockInterviewConfig) => {
    const cleaned = candidateName.trim();
    if (!cleaned) {
      setError('Please enter your candidate name before launching a simulated hiring test.');
      return;
    }
    setError('');
    onStartMock(config, cleaned);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8 dark:border-white/10">
        <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
          Simulated Hiring Environment
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Mock Interview Mode
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#A3AEC2]">
          High-pressure, multi-domain timed assessments simulating real technical screening loops.
          Includes strict countdown enforcement, instant readiness benchmarking, and downloadable
          certificates.
        </p>

        <div className="mt-6 max-w-md">
          <label
            htmlFor="mock-candidate-name"
            className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
          >
            Candidate Name for Simulation
          </label>
          <input
            id="mock-candidate-name"
            type="text"
            value={candidateName}
            onChange={(e) => {
              setCandidateName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Enter your full name"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED] dark:border-white/15 dark:bg-[#111827] dark:text-white"
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#EF4444]">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {MOCK_INTERVIEW_CONFIGS.map((cfg) => (
          <article
            key={cfg.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
                  {cfg.durationMins} MINUTE TEST
                </span>
                <span className="text-xs text-slate-500 dark:text-[#A3AEC2] tabular-nums">
                  {cfg.questionCount} Questions
                </span>
              </div>

              <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
                {cfg.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                {cfg.description}
              </p>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-[#A3AEC2]">Benchmark</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {cfg.companyBenchmark}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-[#A3AEC2]">Domains Covered: </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {cfg.categories.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLaunch(cfg)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Start {cfg.durationMins}-Minute Test</span>
            </button>
          </article>
        ))}
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#111827]/70">
        <ShieldAlert className="mt-0.5 h-5 w-5 text-[#FBBF24] shrink-0" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
          <span className="font-semibold text-slate-900 dark:text-white">
            Simulated Hiring Pressure Protocol:
          </span>{' '}
          The countdown timer turns amber under 5 minutes remaining and red under 60 seconds. Upon
          reaching 00:00, your current responses are automatically submitted and graded.
        </div>
      </div>
    </div>
  );
}
