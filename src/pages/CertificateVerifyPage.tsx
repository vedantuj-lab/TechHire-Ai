import { useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldCheck, XCircle } from 'lucide-react';
import { IssuedCertificate } from '../types/assessment';
import { loadCertificateRegistry, verifyCertificateById } from '../utils/storage';

interface CertificateVerifyPageProps {
  initialQueryId?: string;
  userCertificates: IssuedCertificate[];
}

export function CertificateVerifyPage({
  initialQueryId = '',
  userCertificates,
}: CertificateVerifyPageProps) {
  const [queryId, setQueryId] = useState(initialQueryId);
  const [searched, setSearched] = useState(Boolean(initialQueryId));
  const [match, setMatch] = useState<IssuedCertificate | null>(() =>
    initialQueryId ? verifyCertificateById(initialQueryId) : null
  );

  useEffect(() => {
    if (initialQueryId) {
      setQueryId(initialQueryId);
      setSearched(true);
      setMatch(verifyCertificateById(initialQueryId));
    }
  }, [initialQueryId]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const fromRegistry = verifyCertificateById(queryId);
    if (fromRegistry) {
      setMatch(fromRegistry);
      return;
    }
    const clean = queryId.trim().toUpperCase();
    const fromUser = userCertificates.find((c) => c.id.toUpperCase() === clean) || null;
    setMatch(fromUser);
  };

  const recentIds = loadCertificateRegistry().slice(0, 5);

  return (
    <div className="mx-auto max-w-[840px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#00E5FF]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Certificate Verification Portal
            </h1>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
              Verify authentic TechHire AI credentials by Certificate or Assessment ID.
            </p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Certificate ID (e.g. TH-2026-... or CERT-2026-...)"
              aria-label="Certificate ID"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 font-mono text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Verify Credential
          </button>
        </form>

        {recentIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#A3AEC2]">
            <span>Quick lookup:</span>
            {recentIds.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setQueryId(c.id);
                  setSearched(true);
                  setMatch(c);
                }}
                className="rounded border border-slate-200 px-2 py-0.5 font-mono text-[11px] hover:border-[#7C3AED] dark:border-white/10"
              >
                {c.id}
              </button>
            ))}
          </div>
        )}

        {searched && (
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-white/10">
            {match ? (
              <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#22C55E]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Certification Status: {match.status} & Authentic</span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Certificate ID</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                      {match.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Owner Name</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {match.ownerName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Credential Title</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {match.title} ({match.certificateType})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Issue Date</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {new Date(match.issueDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Completion Score</p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {match.completionScore}% · {match.skillLevel}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#EF4444]">
                  <XCircle className="h-5 w-5" aria-hidden="true" />
                  <span>No verified certificate matches &ldquo;{queryId}&rdquo;</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                  Double-check the Certificate ID printed on the credential PDF or issued in your
                  Profile Dashboard.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
