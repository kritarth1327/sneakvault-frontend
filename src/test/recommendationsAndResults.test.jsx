import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../utils/api';
import { useRecommendations } from '../hooks/useRecommendations';
import Results from '../pages/Results';
import ShowroomCard from '../components/ShowroomCard';

vi.mock('../utils/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
  IMAGE_BASE_URL: 'http://localhost:8000',
}));

describe('useRecommendations & Results', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('calls /recommendations/upload when mode is alternatives or maxPrice is set, and persists across remounts', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        matched_sneaker: {
          id: 'ref-1',
          name: 'Jordan 1 High',
          brand: 'Jordan',
          price: 16000,
          image_filename: 'j1.jpg',
        },
        matched_score: 92.5,
        savings_range: 'Save Rs.8,000 - Rs.11,000',
        alternatives: [
          {
            sneaker: {
              id: 'alt-1',
              name: 'Puma Court',
              brand: 'Puma',
              price: 4999,
              image_filename: 'puma.jpg',
            },
            similarity_score: 81.25,
          },
        ],
      },
    });

    const { result, unmount } = renderHook(() => useRecommendations());
    const file = new File(['img'], 'shoe.png', { type: 'image/png' });

    await act(async () => {
      await result.current.uploadImage(file, { mode: 'alternatives', maxPrice: 6000 });
    });

    expect(api.post).toHaveBeenCalledWith(
      '/recommendations/upload?max_price=6000',
      expect.any(FormData),
      expect.objectContaining({ onUploadProgress: expect.any(Function) })
    );
    expect(result.current.recommendations).toHaveLength(1);

    // Remount hook to simulate browser refresh persistence via sessionStorage
    unmount();
    const { result: remounted } = renderHook(() => useRecommendations());
    expect(remounted.current.recommendations).toHaveLength(1);
    expect(remounted.current.responseData.matched_sneaker.name).toBe('Jordan 1 High');
  });

  it('calls /recommendations/similar when mode is similar and no maxPrice is given', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        recommendations: [
          {
            sneaker: {
              id: 'sim-1',
              name: 'Dunk Low',
              brand: 'Nike',
              price: 8999,
              image_filename: 'dunk.jpg',
            },
            similarity_score: 88.4,
          },
        ],
      },
    });

    const { result } = renderHook(() => useRecommendations());
    const file = new File(['img'], 'shoe.png', { type: 'image/png' });

    await act(async () => {
      await result.current.uploadImage(file, { mode: 'similar' });
    });

    expect(api.post).toHaveBeenCalledWith(
      '/recommendations/similar',
      expect.any(FormData),
      expect.any(Object)
    );
  });

  it('renders empty state cleanly on Results when no scan exists', () => {
    render(
      <MemoryRouter>
        <Results />
      </MemoryRouter>
    );
    expect(screen.getByText(/No results to show/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Upload a Photo/i })).toBeInTheDocument();
  });

  it('renders accessible ShowroomCard with similarity and savings badges', () => {
    const onClick = vi.fn();
    const onToggleSave = vi.fn();
    render(
      <ShowroomCard
        image="http://localhost:8000/images/test.jpg"
        name="Air Force 1"
        brand="Nike"
        price={7999}
        similarity={88.5}
        savingsAmount={4000}
        isSaved={false}
        onToggleSave={onToggleSave}
        onClick={onClick}
      />
    );

    expect(screen.getByRole('button', { name: /View Nike Air Force 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save Air Force 1/i })).toBeInTheDocument();
    expect(screen.getByText(/88\.50% Match/i)).toBeInTheDocument();
    expect(screen.getByText(/Save ₹4,000/i)).toBeInTheDocument();
  });
});
