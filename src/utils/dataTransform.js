import { IMAGE_BASE_URL } from './api';

/**
 * Transform backend sneaker response to frontend model
 * Handles field mapping, image URL generation, and normalization
 */
export function transformSneaker(backendSneaker) {
  if (!backendSneaker) return null;

  return {
    // Core fields
    id: backendSneaker.id,
    name: backendSneaker.name,
    brand: backendSneaker.brand,
    price: backendSneaker.price,
    colorway: backendSneaker.colorway,
    description: backendSneaker.description,

    // Image handling - build full URL from filename
    image_url: buildImageUrl(backendSneaker.image_filename),
    image_filename: backendSneaker.image_filename,

    // Source/retailer information
    source: backendSneaker.source,
    source_url: backendSneaker.source_url,

    // Status flags
    isTrending: backendSneaker.isTrending || false,

    // Similarity score (for recommendation results)
    similarity: backendSneaker.similarity,
  };
}

/**
 * Transform array of sneakers
 */
export function transformSneakers(backendSneakers) {
  if (!Array.isArray(backendSneakers)) return [];
  return backendSneakers.map(transformSneaker);
}

/**
 * Transform recommendation response from backend
 * Handles both direct responses and nested recommendation objects
 */
export function transformRecommendations(backendResponse) {
  // Handle cheap alternatives response { alternatives: [{ sneaker, similarity_score }] }
  if (backendResponse?.alternatives && Array.isArray(backendResponse.alternatives)) {
    return backendResponse.alternatives.map(item => 
      transformRecommendationResult(item.sneaker, item.similarity_score)
    );
  }

  // Handle nested similarity response { recommendations: [{ sneaker, similarity_score }] }
  if (backendResponse?.recommendations && Array.isArray(backendResponse.recommendations)) {
    return backendResponse.recommendations.map(item => 
      transformRecommendationResult(item.sneaker, item.similarity_score)
    );
  }

  // Handle direct array response
  if (Array.isArray(backendResponse)) {
    return transformSneakers(backendResponse);
  }

  // Handle empty or invalid response
  return [];
}

/**
 * Build complete image URL from filename
 * Pattern: {IMAGE_BASE_URL}/images/{image_filename}
 */
export function buildImageUrl(imageFilename) {
  if (!imageFilename) return null;

  // Remove any leading slashes
  const cleanFilename = imageFilename.startsWith('/')
    ? imageFilename.slice(1)
    : imageFilename;

  return `${IMAGE_BASE_URL}/images/${cleanFilename}`;
}

/**
 * Transform single recommendation result from upload
 * Handles similarity score and formatting
 */
export function transformRecommendationResult(backendResult, similarity = null) {
  const transformed = transformSneaker(backendResult);

  // Add similarity score if provided
  if (similarity !== null && similarity !== undefined) {
    transformed.similarity = similarity;
  }

  return transformed;
}
