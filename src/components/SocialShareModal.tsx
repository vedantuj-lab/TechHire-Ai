import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, X } from 'lucide-react';
import { motion } from 'motion/react';

export interface SharePayload {
  kind: 'Certificate' | 'Achievement' | 'Badge' | 'Score';
  title: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
  ownerName: string;
  verificationId?: string;
}

interface SocialShareModalProps {
  payload: SharePayload | null;
  onClose: () => void;
}

export function SocialShareModal({ payload, onClose }: SocialShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!payload) return null;

  const postText = `Excited to share my latest milestone on TechHire AI!\n\n${payload.kind}: ${payload.title}\n${payload.metricLabel}: ${payload.metricValue}${
    payload.verificationId ? `\nVerification ID: ${payload.verificationId}` : ''
  }\n\nContinuously sharpening software engineering & technical interview readiness. #TechHireAI #SoftwareEngineering #TechnicalInterviews`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(postText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadSocialCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#0A0F1E';
    ctx.fillRect(0, 0, 1200, 630);

    // Card frame
    ctx.fillStyle = '#111827';
    ctx.fillRect(48, 48, 1104, 534);
    ctx.strokeStyle = '#7C3AED';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 1104, 534);

    // Header
    ctx.fillStyle = '#00E5FF';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`TECHHIRE AI  ·  VERIFIED ${payload.kind.toUpperCase()}`, 96, 122);

    // Main title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(payload.title.slice(0, 38), 96, 224);

    // Subtitle
    ctx.fillStyle = '#A3AEC2';
    ctx.font = '26px sans-serif';
    ctx.fillText(payload.subtitle.slice(0, 64), 96, 282);

    // Metric block
    ctx.fillStyle = '#182134';
    ctx.fillRect(96, 340, 1008, 130);
    ctx.fillStyle = '#A3AEC2';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(payload.metricLabel.toUpperCase(), 128, 388);
    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(payload.metricValue, 128, 442);

    // Footer
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(payload.ownerName, 96, 536);

    if (payload.verificationId) {
      ctx.fillStyle = '#00E5FF';
      ctx.font = '20px monospace';
      ctx.fillText(`ID: ${payload.verificationId}`, 860, 536);
    }

    const link = document.createElement('a');
    link.download = `TechHire-AI-Social-Card-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const linkedInUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
    postText
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-share-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#111827]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div>
            <h2
              id="social-share-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Share {payload.kind} & Generate Social Card
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
              Ready for LinkedIn, engineering portfolios, and resumes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#182134] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Social Card Preview */}
        <div className="mt-5 rounded-xl border border-[#7C3AED]/50 bg-[#0A0F1E] p-6 text-white">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-[#00E5FF]">
            TECHHIRE AI · VERIFIED {payload.kind.toUpperCase()}
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-white">{payload.title}</h3>
          <p className="mt-1 text-xs text-[#A3AEC2]">{payload.subtitle}</p>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-[#182134] px-4 py-3">
            <span className="text-xs text-[#A3AEC2]">{payload.metricLabel}</span>
            <span className="font-mono text-base font-bold tabular-nums text-[#22C55E]">
              {payload.metricValue}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#A3AEC2]">
            <span className="font-semibold text-white">{payload.ownerName}</span>
            {payload.verificationId && (
              <span className="font-mono text-[#00E5FF]">{payload.verificationId}</span>
            )}
          </div>
        </div>

        {/* LinkedIn-Friendly Post Draft */}
        <div className="mt-4">
          <label
            htmlFor="linkedin-post-copy"
            className="block text-xs font-medium text-slate-600 dark:text-[#A3AEC2]"
          >
            LinkedIn-Friendly Post Copy
          </label>
          <textarea
            id="linkedin-post-copy"
            readOnly
            rows={4}
            value={postText}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 dark:border-white/10 dark:bg-[#182134] dark:text-slate-200"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-[#182134]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                  <span>Copied Post</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Post</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadSocialCard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-[#182134]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Social Card (PNG)</span>
            </button>
          </div>

          <a
            href={linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
          >
            <span>Share on LinkedIn</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </div>
  );
}
