import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { transformRecommendations } from '../utils/dataTransform';

const LAST_SCAN_KEY = 'sneakvault_last_scan';
const SCAN_HISTORY_KEY = 'sneakvault_scan_history';
const SCAN_UPDATED_EVENT = 'sneakvault:scan-updated';
const MAX_HISTORY_ITEMS = 5;

function readLastScan() {
  try {
    const raw = window.sessionStorage.getItem(LAST_SCAN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.recommendations)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLastScan(payload) {
  try {
    if (!payload) {
      window.sessionStorage.removeItem(LAST_SCAN_KEY);
    } else {
      window.sessionStorage.setItem(LAST_SCAN_KEY, JSON.stringify(payload));
    }
    window.dispatchEvent(new CustomEvent(SCAN_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function readScanHistory() {
  try {
    const raw = window.localStorage.getItem(SCAN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function pushScanHistory(entry) {
  try {
    const current = readScanHistory();
    const next = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SCAN_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useRecommendations() {
  const [scanState, setScanState] = useState(() => readLastScan());
  const [scanHistory, setScanHistory] = useState(() => readScanHistory());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const sync = () => {
      setScanState(readLastScan());
      setScanHistory(readScanHistory());
    };
    window.addEventListener(SCAN_UPDATED_EVENT, sync);
    return () => window.removeEventListener(SCAN_UPDATED_EVENT, sync);
  }, []);

  const uploadImage = useCallback(async (file, options = {}) => {
    // Backwards-compatible support if a numeric maxPrice was passed as 2nd arg
    const normalizedOptions =
      typeof options === 'number' || options === null
        ? { maxPrice: options }
        : options;

    const {
      maxPrice = null,
      mode = null,
      onUploadProgress = null,
      sourceLabel = null,
    } = normalizedOptions;

    const hasBudget =
      maxPrice !== null && maxPrice !== undefined && String(maxPrice).trim() !== '';
    const useAlternativesEndpoint = mode === 'alternatives' || hasBudget;

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);

      let url = useAlternativesEndpoint
        ? '/recommendations/upload'
        : '/recommendations/similar';

      if (useAlternativesEndpoint && hasBudget) {
        url += `?max_price=${encodeURIComponent(maxPrice)}`;
      }

      const response = await api.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (typeof onUploadProgress === 'function' && progressEvent.total) {
            const pct = Math.min(
              100,
              Math.round((progressEvent.loaded * 100) / progressEvent.total)
            );
            onUploadProgress(pct);
          }
        },
      });

      const transformedRecommendations = transformRecommendations(response.data);
      const nextPayload = {
        id: `scan_${Date.now()}`,
        timestamp: Date.now(),
        recommendations: transformedRecommendations,
        responseData: response.data,
        scanMeta: {
          mode: useAlternativesEndpoint ? 'alternatives' : 'similar',
          maxPrice: hasBudget ? Number(maxPrice) : null,
          fileName: sourceLabel || file?.name || 'Sneaker scan',
        },
      };

      writeLastScan(nextPayload);
      pushScanHistory(nextPayload);
      setScanState(nextPayload);
      setScanHistory(readScanHistory());

      return response.data;
    } catch (err) {
      const errorMessage = err.message || 'Failed to process image';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHistoryItem = useCallback((historyEntry) => {
    if (!historyEntry) return;
    writeLastScan(historyEntry);
    setScanState(historyEntry);
  }, []);

  const clearHistory = useCallback(() => {
    try {
      window.localStorage.removeItem(SCAN_HISTORY_KEY);
      setScanHistory([]);
      window.dispatchEvent(new CustomEvent(SCAN_UPDATED_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const reset = useCallback(() => {
    writeLastScan(null);
    setScanState(null);
    setError(null);
  }, []);

  return {
    recommendations: scanState?.recommendations || [],
    responseData: scanState?.responseData || null,
    scanMeta: scanState?.scanMeta || null,
    scanHistory,
    loading,
    error,
    uploadImage,
    loadHistoryItem,
    clearHistory,
    clearError,
    reset,
  };
}
