import { describe, it, expect } from 'vitest';
import {
  validateUploadFile,
  validateMaxPrice,
  MAX_UPLOAD_SIZE_BYTES,
} from '../utils/uploadValidation';

describe('uploadValidation', () => {
  it('accepts valid image files within 10MB', () => {
    const file = new File(['hello'], 'shoe.jpg', { type: 'image/jpeg' });
    expect(validateUploadFile(file)).toEqual({ valid: true, error: null });
  });

  it('rejects non-image files', () => {
    const file = new File(['hello'], 'doc.pdf', { type: 'application/pdf' });
    const result = validateUploadFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/Unsupported file type/i);
  });

  it('rejects files exceeding 10MB', () => {
    const oversized = {
      name: 'huge.png',
      type: 'image/png',
      size: MAX_UPLOAD_SIZE_BYTES + 1024,
    };
    const result = validateUploadFile(oversized);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/10MB/i);
  });

  it('validates optional integer budget cleanly', () => {
    expect(validateMaxPrice('')).toEqual({ valid: true, value: null, error: null });
    expect(validateMaxPrice('5000')).toEqual({ valid: true, value: 5000, error: null });
    expect(validateMaxPrice('-100').valid).toBe(false);
    expect(validateMaxPrice('500.5').valid).toBe(false);
  });
});
