import { describe, expect, it, vi } from 'vitest';
import { chooseFeaturedSneaker } from '../utils/featuredSneaker';

const pairs = [
  { id: 'one', image_url: '/one.jpg' },
  { id: 'two', image_url: '/two.jpg' },
  { id: 'three', image_url: '/three.jpg' },
];

describe('chooseFeaturedSneaker', () => {
  it('chooses a different pair from the previous visit', () => {
    const random = vi.fn(() => 0);

    expect(chooseFeaturedSneaker(pairs, 'one', random)).toEqual(pairs[1]);
  });

  it('returns null when no displayable pairs are available', () => {
    expect(chooseFeaturedSneaker([{ id: 'one' }], null)).toBeNull();
  });

  it('uses the only pair when there is no alternative', () => {
    expect(chooseFeaturedSneaker([pairs[0]], 'one')).toEqual(pairs[0]);
  });
});
