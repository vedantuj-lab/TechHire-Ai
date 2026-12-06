import { Download, Printer, Share2, ShieldCheck, X } from 'lucide-react';
import { motion } from 'motion/react';
import { AssessmentResult, IssuedCertificate } from '../types/assessment';
import { downloadCertificatePdf } from '../utils/certificatePdf';

interface CertificateModalProps {
  result: AssessmentResult | null;
  certificate?: IssuedCertificate | null;
  onShare?: (cert: IssuedCertificate) => void;
  onVerify?: (certId: string) => void;
  onClose: () => void;
}

export function CertificateModal({
  result,
  certificate,
  onShare,
  onVerify,
  onClose,
}: CertificateModalProps) {
  if (!result && !certificate) return null;

  const activeCert: IssuedCertificate = certificate || {
    id: result!.id,
    userId: result!.userId || 'guest',
    ownerName: result!.candidateName,
    title: `${result!.trackName} Assessment`,
    certificateType: result!.isMockInterview ? 'Track Completion' : 'Assessment Completion',
    assessmentName: result!.trackName,
    completionScore: result!.scorePercentage,
    skillLevel: result!.performanceLevel,
    issueDate: result!.completedAt,
    status: 'Verified',
  };

  const formattedDate = new Date(activeCert.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownload = () => {
    const pdfInput: AssessmentResult = result || {
      id: activeCert.id,
      candidateName: activeCert.ownerName,
      trackId: activeCert.id,
      trackName: activeCert.title,
      difficultyFilter: 'All',
      isMockInterview: false,
      completedAt: activeCert.issueDate,
      totalQuestions: 100,
      correctAnswers: activeCert.completionScore,
      incorrectAnswers: 100 - activeCert.completionScore,
      skippedQuestions: 0,
      scorePercentage: activeCert.completionScore,
      readinessScore: activeCert.completionScore,
      performanceLevel: 'Interview Ready Elite',
      timeConsumedSeconds: 0,
      avgResponseTimeSeconds: 0,
      questionRecords: [],
      categoryBreakdown: {},
    };
    downloadCertificatePdf(pdfInput);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#111827]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div>
            <h2
              id="certificate-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {activeCert.certificateType} Credential
            </h2>
            <p className="font-mono text-xs text-slate-500 dark:text-[#A3AEC2]">
              Verification ID: {activeCert.id} · {activeCert.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#182134] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Certificate Architectural Preview */}
        <div className="mt-5 rounded-xl border-2 border-[#7C3AED]/60 bg-[#0A0F1E] p-6 text-white sm:p-8 print:border-black print:bg-white print:text-black">
          <div className="border border-white/15 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-semibold tracking-wider text-[#00E5FF]">
                TECHHIRE AI · {activeCert.certificateType.toUpperCase()}
              </p>
              <ShieldCheck className="h-5 w-5 text-[#00E5FF]" aria-hidden="true" />
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Certificate of Technical Readiness
            </h3>
            <p className="mt-2 text-xs text-[#A3AEC2]">
              Awarded to recognize verified engineering assessment performance:
            </p>

            <p className="mt-4 border-b border-[#7C3AED] pb-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {activeCert.ownerName}
            </p>

            <div className="mt-5">
              <p className="text-xs text-[#A3AEC2]">Certification / Assessment</p>
              <p className="mt-0.5 font-display text-xl font-semibold text-[#00E5FF]">
                {activeCert.title}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-[#A3AEC2]">COMPLETION SCORE</p>
                <p className="mt-1 font-mono text-base font-bold tabular-nums text-white">
                  {activeCert.completionScore}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#A3AEC2]">SKILL LEVEL</p>
                <p className="mt-1 text-sm font-semibold text-[#22C55E]">
                  {activeCert.skillLevel}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#A3AEC2]">ISSUE DATE</p>
                <p className="mt-1 text-xs font-medium text-white">{formattedDate}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#A3AEC2]">VERIFICATION ID</p>
                <p className="mt-1 font-mono text-xs font-medium text-white">{activeCert.id}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap gap-2">
            {onVerify && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onVerify(activeCert.id);
                }}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
              >
                Verify Credential
              </button>
            )}
            {onShare && (
              <button
                type="button"
                onClick={() => onShare(activeCert)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>LinkedIn Share Card</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PDF</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
