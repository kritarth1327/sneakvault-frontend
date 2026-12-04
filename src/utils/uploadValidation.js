export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

/**
 * Validate a sneaker photo before preview or upload.
 */
export function validateUploadFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file to scan.' };
  }

  const isImageType =
    Boolean(file.type && file.type.startsWith('image/')) &&
    (ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase()) || file.type.startsWith('image/'));

  if (!isImageType) {
    return {
      valid: false,
      error: 'Unsupported file type. Please choose a JPG, PNG, or WEBP image.',
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Image is ${sizeMb}MB, which exceeds the 10MB upload limit.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Validate optional max budget input (in INR).
 */
export function validateMaxPrice(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return { valid: true, value: null, error: null };
  }

  const trimmed = String(rawValue).trim();
  if (trimmed === '') {
    return { valid: true, value: null, error: null };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
    return {
      valid: false,
      value: null,
      error: 'Please enter a valid whole-rupee budget greater than 0.',
    };
  }

  return { valid: true, value: parsed, error: null };
}
