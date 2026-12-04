import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { transformSneakers, transformSneaker } from '../utils/dataTransform';

export function useSneakers() {
  const [sneakers, setSneakers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSneakers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/sneakers');
      const transformedSneakers = transformSneakers(response.data);
      setSneakers(transformedSneakers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSneakers();
  }, [fetchSneakers]);

  return { sneakers, loading, error, refetch: fetchSneakers };
}

export function useSneaker(id) {
  const [sneaker, setSneaker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSneaker = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/sneakers/${id}`);
      const transformedSneaker = transformSneaker(response.data);
      setSneaker(transformedSneaker);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSneaker();
  }, [fetchSneaker]);

  return { sneaker, loading, error, refetch: fetchSneaker };
}
