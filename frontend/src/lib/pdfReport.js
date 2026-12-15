import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export function buildVerifyUrl(passportUid) {
  if (typeof window === 'undefined') return `#/verify/${passportUid}`;
  const base = import.meta.env?.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${window.location.origin}${normalizedBase}#/verify/${passportUid}`;
}

export async function generateQrDataUrl(text, size = 240) {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#14532D',
      light: '#FFFFFF',
    },
  });
}

export async function downloadScanPdfReport(scan) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = 16;

  // Header
  doc.setFillColor(20, 83, 45);
  doc.rect(0, 0, 210, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('SantraScan — Sapling Screening Report', 14, 12);
  doc.setFontSize(9.5);
  doc.text('Nagpur RISE • ICAR-CCRI Screening Aid (Non-Statutory)', 14, 19);

  y = 35;
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(11);
  doc.text(`Scan UID: ${scan.scan_uid || 'N/A'}`, 14, y);
  doc.text(`Plant Tag: ${scan.plant_uid || 'N/A'}`, 110, y);
  y += 7;
  doc.text(`Nursery: ${scan.nursery_name || 'N/A'}`, 14, y);
  doc.text(`Batch: ${scan.batch_code || 'N/A'}`, 110, y);
  y += 7;
  doc.text(`Variety: ${scan.variety || 'Nagpur Mandarin'}`, 14, y);
  doc.text(`Rootstock: ${scan.rootstock || 'Rangpur Lime'}`, 110, y);
  y += 10;

  // Classification Box
  doc.setDrawColor(20, 83, 45);
  doc.setFillColor(248, 250, 245);
  doc.roundedRect(14, y, 182, 26, 3, 3, 'FD');
  doc.setFontSize(12);
  doc.text(`Classification: ${(scan.overall_verdict || 'questionable').toUpperCase()}`, 18, y + 8);
  doc.setFontSize(10);
  const scoreText =
    scan.quality_score !== undefined && scan.quality_score !== null
      ? `Overall Quality Score: ${scan.quality_score}/100`
      : 'Quality Score: N/A';
  doc.text(
    `${scoreText}   |   Signal Agreement: ${Math.round((scan.confidence_score || 0) * 100)}%`,
    18,
    y + 15
  );
  doc.text(
    `Growth: ${scan.growth_score || 'OK'}   |   Leaf: ${scan.leaf_score || 'OK'}   |   Graft: ${scan.graft_score || 'OK'}`,
    18,
    y + 22
  );
  y += 34;

  // Why explanation
  if (scan.why_explanation) {
    doc.setFontSize(11);
    doc.text('Screening Rationale:', 14, y);
    y += 5.5;
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(scan.why_explanation, 180);
    doc.text(lines, 14, y);
    y += lines.length * 4.5 + 4;
  }

  // Visual observations
  const obsList = scan.visual_observations || [];
  if (obsList.length > 0) {
    doc.setFontSize(11);
    doc.text('Visual Observations (Screening Aid):', 14, y);
    y += 5.5;
    doc.setFontSize(9.5);
    obsList.slice(0, 6).forEach((item) => {
      doc.text(`• ${item}`, 16, y);
      y += 4.8;
    });
    y += 3;
  }

  // Recommendations
  const recList = scan.recovery_advisory?.prevention_measures || [];
  if (recList.length > 0) {
    doc.setFontSize(11);
    doc.text('Recommended Cultural & Preventive Actions:', 14, y);
    y += 5.5;
    doc.setFontSize(9.5);
    recList.slice(0, 5).forEach((rec) => {
      const wrapped = doc.splitTextToSize(`• ${rec}`, 176);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 4.5 + 1;
    });
    y += 4;
  }

  // Embed up to 2 scan photos if available
  const imgs = (scan.images || []).filter((img) => img.file_path?.startsWith('data:image/')).slice(0, 2);
  if (imgs.length > 0 && y < 220) {
    doc.setFontSize(11);
    doc.text('Captured Inspection Views:', 14, y);
    y += 4;
    imgs.forEach((img, idx) => {
      try {
        doc.addImage(img.file_path, 'JPEG', 14 + idx * 55, y, 48, 36);
      } catch {
        // Ignore unembeddable images
      }
    });
    y += 42;
  }

  // QR Code if passport exists
  if (scan.passport_uid) {
    const verifyUrl = buildVerifyUrl(scan.passport_uid);
    const qrUrl = await generateQrDataUrl(verifyUrl, 180);
    const qrY = Math.min(y, 232);
    doc.addImage(qrUrl, 'PNG', 158, qrY, 36, 36);
    doc.setFontSize(8.5);
    doc.text(`Passport: ${scan.passport_uid}`, 158, qrY + 40);
  }

  // Footer disclaimer
  doc.setFontSize(8.5);
  doc.setTextColor(120, 120, 120);
  doc.text('Screening aid. Confirm with an agriculture expert or lab.', 14, 286);

  doc.save(`SantraScan_Report_${scan.scan_uid || scan.id}.pdf`);
}

export async function downloadPassportPdf(passport) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFillColor(20, 83, 45);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('SantraScan Digital Plant Passport', 14, 13);
  doc.setFontSize(10);
  doc.text(`Passport UID: ${passport.passport_uid}   •   ${passport.review_status}`, 14, 21);

  doc.setTextColor(31, 41, 55);
  doc.setFontSize(12);
  let y = 40;
  const rows = [
    ['Plant Tag', passport.plant_uid],
    ['Scan Reference', passport.scan_uid],
    ['Origin Nursery', passport.nursery_name],
    ['Batch Code', passport.batch_code],
    ['Scion Variety', passport.variety],
    ['Rootstock', passport.rootstock],
    ['Status', `${(passport.verdict || '').toUpperCase()} (Field Survival: ${passport.survival_status})`],
    ['Issued Date', passport.issue_date],
    ['Verification Hash', passport.verification_hash],
  ];

  rows.forEach(([label, val]) => {
    doc.setFont(undefined, 'bold');
    doc.text(`${label}:`, 14, y);
    doc.setFont(undefined, 'normal');
    doc.text(String(val || 'N/A'), 64, y);
    y += 9;
  });

  const verifyUrl = buildVerifyUrl(passport.passport_uid);
  const qrDataUrl = await generateQrDataUrl(verifyUrl, 240);
  doc.addImage(qrDataUrl, 'PNG', 145, 38, 48, 48);
  doc.setFontSize(8.5);
  doc.text('Scan QR to verify online:', 145, 91);
  const urlLines = doc.splitTextToSize(verifyUrl, 52);
  doc.text(urlLines, 145, 96);

  doc.setFontSize(8.5);
  doc.setTextColor(110, 110, 110);
  doc.text(passport.disclaimer || 'Screening aid. Confirm with an agriculture expert or lab.', 14, 282);

  doc.save(`SantraScan_Passport_${passport.passport_uid}.pdf`);
}
