export function chooseFeaturedSneaker(sneakers, previousId, random = Math.random) {
  const candidates = sneakers.filter((sneaker) => sneaker?.id && sneaker.image_url);
  if (candidates.length === 0) return null;

  const differentPairs = candidates.filter(
    (sneaker) => String(sneaker.id) !== String(previousId)
  );
  const pool = differentPairs.length > 0 ? differentPairs : candidates;
  const index = Math.min(Math.floor(random() * pool.length), pool.length - 1);

  return pool[index];
}
