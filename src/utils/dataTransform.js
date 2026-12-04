import { IMAGE_BASE_URL } from './api';

/**
 * Normalize similarity scores across 0..1 and 0..100 backend formats into 0..100.
 */
export function normalizeSimilarityScore(score) {
  if (score === null || score === undefined || score === '') return null;
  const numeric = Number(score);
  if (!Number.isFinite(numeric) || numeric < 0) return null;
  const scaled = numeric <= 1 ? numeric * 100 : numeric;
  return Math.min(100, Math.round(scaled * 100) / 100);
}

/**
 * Format similarity score consistently as e.g. "89.97%".
 */
export function formatSimilarity(score) {
  const normalized = normalizeSimilarityScore(score);
  if (normalized === null) return null;
  return `${normalized.toFixed(2)}%`;
}

/**
 * Build complete image URL from filename or fallback URL.
 * Pattern: {IMAGE_BASE_URL}/images/{image_filename}
 */
export function buildImageUrl(imageFilename, fallbackImageUrl = null) {
  if (typeof imageFilename === 'string' && imageFilename.trim()) {
    const trimmed = imageFilename.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    const cleanFilename = trimmed.replace(/^\/+/, '');
    return `${IMAGE_BASE_URL}/images/${cleanFilename}`;
  }

  if (typeof fallbackImageUrl === 'string' && fallbackImageUrl.trim()) {
    return fallbackImageUrl.trim();
  }

  return null;
}

/**
 * Transform backend sneaker response to frontend model.
 * Handles field mapping, image URL generation, and defensive normalization.
 */
export function transformSneaker(backendSneaker) {
  if (!backendSneaker || typeof backendSneaker !== 'object') return null;

  const numericPrice =
    backendSneaker.price !== null &&
    backendSneaker.price !== undefined &&
    backendSneaker.price !== ''
      ? Number(backendSneaker.price)
      : null;

  return {
    id: backendSneaker.id ? String(backendSneaker.id) : '',
    name: backendSneaker.name || 'Unnamed Sneaker',
    brand: backendSneaker.brand || 'Unknown',
    price: Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : null,
    colorway: backendSneaker.colorway || null,
    description: backendSneaker.description || null,
    image_url: buildImageUrl(backendSneaker.image_filename, backendSneaker.image_url),
    image_filename: backendSneaker.image_filename || null,
    source: backendSneaker.source || null,
    source_url: backendSneaker.source_url || null,
    isTrending: Boolean(backendSneaker.isTrending),
    similarity: normalizeSimilarityScore(backendSneaker.similarity),
  };
}

/**
 * Transform array of sneakers, dropping malformed entries.
 */
export function transformSneakers(backendSneakers) {
  if (!Array.isArray(backendSneakers)) return [];
  return backendSneakers.map(transformSneaker).filter(Boolean);
}

/**
 * Transform single recommendation result from upload.
 */
export function transformRecommendationResult(backendResult, similarity = null) {
  const transformed = transformSneaker(backendResult);
  if (!transformed) return null;

  const normalizedSimilarity = normalizeSimilarityScore(similarity);
  if (normalizedSimilarity !== null) {
    transformed.similarity = normalizedSimilarity;
  }

  return transformed;
}

/**
 * Transform recommendation response from backend.
 * Supports SmartBuy ({ alternatives, matched_sneaker }), Similar ({ recommendations }), and arrays.
 */
export function transformRecommendations(backendResponse) {
  if (!backendResponse) return [];

  if (Array.isArray(backendResponse.alternatives)) {
    return backendResponse.alternatives
      .map((item) => transformRecommendationResult(item?.sneaker, item?.similarity_score))
      .filter(Boolean);
  }

  if (Array.isArray(backendResponse.recommendations)) {
    return backendResponse.recommendations
      .map((item) => transformRecommendationResult(item?.sneaker, item?.similarity_score))
      .filter(Boolean);
  }

  if (Array.isArray(backendResponse)) {
    return transformSneakers(backendResponse);
  }

  return [];
}
