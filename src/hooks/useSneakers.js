import { useState, useEffect } from 'react';
import api from '../utils/api';
import { transformSneakers, transformSneaker } from '../utils/dataTransform';

export function useSneakers() {
  const [sneakers, setSneakers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSneakers();
  }, []);

  const fetchSneakers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/sneakers');
      // Transform all sneakers through data layer
      const transformedSneakers = transformSneakers(response.data);
      setSneakers(transformedSneakers);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching sneakers:', err);
    } finally {
      setLoading(false);
    }
  };

  return { sneakers, loading, error, refetch: fetchSneakers };
}

export function useSneaker(id) {
  const [sneaker, setSneaker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchSneaker();
    }
  }, [id]);

  const fetchSneaker = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/sneakers/${id}`);
      // Transform single sneaker through data layer
      const transformedSneaker = transformSneaker(response.data);
      setSneaker(transformedSneaker);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching sneaker:', err);
    } finally {
      setLoading(false);
    }
  };

  return { sneaker, loading, error, refetch: fetchSneaker };
}
