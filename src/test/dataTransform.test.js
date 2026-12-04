import { describe, it, expect } from 'vitest';
import {
  normalizeSimilarityScore,
  formatSimilarity,
  buildImageUrl,
  transformSneaker,
  transformRecommendations,
} from '../utils/dataTransform';

describe('dataTransform utilities', () => {
  it('normalizes both 0-1 and 0-100 similarity scores into 0-100', () => {
    expect(normalizeSimilarityScore(0.95)).toBe(95);
    expect(normalizeSimilarityScore(89.97)).toBe(89.97);
    expect(normalizeSimilarityScore(1)).toBe(100);
    expect(normalizeSimilarityScore(null)).toBeNull();
    expect(normalizeSimilarityScore(-5)).toBeNull();
  });

  it('formats similarity scores consistently', () => {
    expect(formatSimilarity(0.95)).toBe('95.00%');
    expect(formatSimilarity(89.97)).toBe('89.97%');
    expect(formatSimilarity(undefined)).toBeNull();
  });

  it('builds image URLs from image_filename or absolute URLs', () => {
    expect(buildImageUrl('af1.jpg')).toBe('http://localhost:8000/images/af1.jpg');
    expect(buildImageUrl('/af1.jpg')).toBe('http://localhost:8000/images/af1.jpg');
    expect(buildImageUrl('https://cdn.example.com/shoe.png')).toBe(
      'https://cdn.example.com/shoe.png'
    );
    expect(buildImageUrl(null, 'https://fallback.example.com/shoe.png')).toBe(
      'https://fallback.example.com/shoe.png'
    );
  });

  it('transforms sneaker objects defensively', () => {
    expect(transformSneaker(null)).toBeNull();
    const sneaker = transformSneaker({
      id: 42,
      name: 'Air Max 90',
      brand: 'Nike',
      price: '7999',
      image_filename: 'am90.webp',
    });
    expect(sneaker).toMatchObject({
      id: '42',
      name: 'Air Max 90',
      brand: 'Nike',
      price: 7999,
      image_url: 'http://localhost:8000/images/am90.webp',
    });
  });

  it('transforms both alternatives and recommendations payloads', () => {
    const smartBuy = transformRecommendations({
      alternatives: [
        {
          sneaker: { id: '1', name: 'Alt Shoe', brand: 'Puma', price: 3999, image_filename: 'a.jpg' },
          similarity_score: 84.5,
        },
        null,
      ],
    });
    expect(smartBuy).toHaveLength(1);
    expect(smartBuy[0].similarity).toBe(84.5);

    const similar = transformRecommendations({
      recommendations: [
        {
          sneaker: { id: '2', name: 'Sim Shoe', brand: 'Adidas', price: 6999, image_filename: 'b.jpg' },
          similarity_score: 0.91,
        },
      ],
    });
    expect(similar).toHaveLength(1);
    expect(similar[0].similarity).toBe(91);
  });
});
