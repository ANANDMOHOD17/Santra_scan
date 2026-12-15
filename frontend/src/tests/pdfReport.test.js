import { describe, it, expect } from 'vitest';
import { buildVerifyUrl, generateQrDataUrl } from '../lib/pdfReport';

describe('QR verification URL and generation', () => {
  it('builds a hash-routed verify URL for passport UID', () => {
    expect(buildVerifyUrl('PSP-NGP-77421')).toBe('#/verify/PSP-NGP-77421');
  });

  it('generates a valid PNG data URL QR code', async () => {
    const dataUrl = await generateQrDataUrl('https://anandmohod17.github.io/Santra_scan/#/verify/PSP-NGP-77421', 120);
    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(dataUrl.length).toBeGreaterThan(200);
  });
});
