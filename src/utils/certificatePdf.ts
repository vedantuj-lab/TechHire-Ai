import { jsPDF } from 'jspdf';
import { AssessmentResult } from '../types/assessment';

export function downloadCertificatePdf(result: AssessmentResult): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Deep obsidian background
  doc.setFillColor(10, 15, 30);
  doc.rect(0, 0, width, height, 'F');

  // Subtle inner frame
  doc.setFillColor(17, 24, 39);
  doc.roundedRect(28, 28, width - 56, height - 56, 8, 8, 'F');

  // Outer border accent
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(2);
  doc.roundedRect(28, 28, width - 56, height - 56, 8, 8, 'S');

  // Hairline inner border
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.75);
  doc.roundedRect(42, 42, width - 84, height - 84, 4, 4, 'S');

  // Header Brand
  doc.setTextColor(0, 229, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TECHHIRE AI  |  TECHNICAL ASSESSMENT VERIFICATION', 72, 86);

  // Main Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.text('Certificate of Technical Readiness', 72, 136);

  // Sub-intro
  doc.setTextColor(163, 174, 194);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text('This credential verifies that the engineering candidate below successfully completed', 72, 172);

  // Candidate Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.text(result.candidateName, 72, 224);

  // Divider line under name
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(1.5);
  doc.line(72, 238, 460, 238);

  // Track Name
  doc.setTextColor(163, 174, 194);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text('Assessment Track Completed', 72, 274);

  doc.setTextColor(0, 229, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(result.trackName, 72, 302);

  // Metrics Grid
  const formattedDate = new Date(result.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const metrics = [
    { label: 'SCORE ACHIEVED', value: `${result.scorePercentage}% (${result.correctAnswers}/${result.totalQuestions})` },
    { label: 'READINESS RATING', value: `${result.performanceLevel} (${result.readinessScore}%)` },
    { label: 'ISSUED DATE', value: formattedDate },
    { label: 'ASSESSMENT ID', value: result.id },
  ];

  metrics.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 72 + col * 340;
    const y = 356 + row * 64;

    doc.setTextColor(163, 174, 194);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(m.label, x, y);

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(m.value, x, y + 20);
  });

  // Footer signature / seal box
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.75);
  doc.line(72, height - 92, width - 72, height - 92);

  doc.setTextColor(163, 174, 194);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('TechHire AI Technical Evaluation Board', 72, height - 68);
  doc.text(`Difficulty Tier: ${result.difficultyFilter}  ·  Weighted Industry Readiness Standard`, width - 350, height - 68);

  const safeSlug = result.trackName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`TechHire-AI-Certificate-${safeSlug}-${result.id}.pdf`);
}
