import { useState } from 'react';
import api from '../utils/api';
import { transformRecommendations, transformRecommendationResult } from '../utils/dataTransform';

// Global state to persist across route changes
let globalRecommendations = [];
let globalResponseData = null;

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState(globalRecommendations);
  const [responseData, setResponseData] = useState(globalResponseData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const uploadImage = async (file, maxPrice = null) => {
    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);

      // Append max_price if provided (for cheap alternatives)
      let url = '/recommendations/similar';
      if (maxPrice !== null && maxPrice !== undefined) {
        url += `?max_price=${encodeURIComponent(maxPrice)}`;
      }

      console.log(`Uploading image to ${url}...`);
      const response = await api.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Backend response:', response.data);

      // Transform recommendations through data layer
      const transformedRecommendations = transformRecommendations(response.data);
      
      console.log('Transformed recommendations:', transformedRecommendations);

      if (transformedRecommendations.length === 0) {
        console.warn('Backend returned no recommendations');
      }

      // Update global and local state
      globalRecommendations = transformedRecommendations;
      globalResponseData = response.data;
      
      setRecommendations(transformedRecommendations);
      setResponseData(response.data);
      
      return response.data;
    } catch (err) {
      const errorMessage = err.message || 'Failed to process image';
      setError(errorMessage);
      console.error('Error uploading image:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    recommendations,
    responseData,
    loading,
    error,
    uploadImage,
    reset: () => {
      globalRecommendations = [];
      globalResponseData = null;
      setRecommendations([]);
      setResponseData(null);
      setError(null);
    },
  };
}
