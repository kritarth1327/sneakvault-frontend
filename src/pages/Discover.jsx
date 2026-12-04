import { useState, useRef, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Layout from '../components/Layout';
import ShowroomCard from '../components/ShowroomCard';
import GsapSneakerHero from '../components/GsapSneakerHero';
import VaultCounter from '../components/VaultCounter';
import Button from '../components/Button';
import { useSneakers } from '../hooks/useSneakers';
import { useSavedSneakers } from '../hooks/useSavedSneakers';
import { chooseFeaturedSneaker } from '../utils/featuredSneaker';
import { Search, Loader, ArrowDown, Camera, Sparkles, Bookmark } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURED_SESSION_KEY = 'sneakvault_featured_pair_session';
const LAST_FEATURED_KEY = 'sneakvault_last_featured_pair';

export default function Discover() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { sneakers, loading, error } = useSneakers();
  const { isSaved, toggleSave, savedSneakers } = useSavedSneakers();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [featuredSneakerId, setFeaturedSneakerId] = useState(null);
  const showSavedOnly = searchParams.get('saved') === '1';

  const collectionRef = useRef(null);
  const gridContainerRef = useRef(null);

  const featuredPairs = useMemo(
    () => sneakers.filter((sneaker) => sneaker.id && sneaker.image_url),
    [sneakers]
  );
  const featuredSneaker =
    featuredPairs.find((sneaker) => String(sneaker.id) === featuredSneakerId) || null;
  const featuredIndex = featuredPairs.findIndex(
    (sneaker) => String(sneaker.id) === featuredSneakerId
  );

  const rememberFeaturedPair = (sneaker) => {
    if (!sneaker?.id) return;

    const id = String(sneaker.id);
    setFeaturedSneakerId(id);
    try {
      window.sessionStorage.setItem(FEATURED_SESSION_KEY, id);
    } catch {
      // The carousel still works when browser storage is unavailable.
    }
    try {
      window.localStorage.setItem(LAST_FEATURED_KEY, id);
    } catch {
      // The carousel still works when browser storage is unavailable.
    }
  };

  useEffect(() => {
    if (featuredPairs.length === 0 || featuredSneakerId) return;

    let sessionId = null;
    let previousId = null;
    try {
      sessionId = window.sessionStorage.getItem(FEATURED_SESSION_KEY);
    } catch {
      // Select a pair without session persistence if storage is unavailable.
    }
    try {
      previousId = window.localStorage.getItem(LAST_FEATURED_KEY);
    } catch {
      // Select a pair without cross-session persistence if storage is unavailable.
    }

    const existingPair = featuredPairs.find(
      (sneaker) => String(sneaker.id) === sessionId
    );
    rememberFeaturedPair(
      existingPair || chooseFeaturedSneaker(featuredPairs, previousId)
    );
  }, [featuredPairs, featuredSneakerId]);

  const moveFeaturedPair = (offset) => {
    if (featuredPairs.length < 2) return;
    const currentIndex = Math.max(featuredIndex, 0);
    const nextIndex = (currentIndex + offset + featuredPairs.length) % featuredPairs.length;
    rememberFeaturedPair(featuredPairs[nextIndex]);
  };

  const shuffleFeaturedPair = () => {
    const nextPair = chooseFeaturedSneaker(featuredPairs, featuredSneakerId);
    if (nextPair) rememberFeaturedPair(nextPair);
  };

  const brands = useMemo(
    () => ['all', ...new Set(sneakers.map((s) => s.brand || 'Unknown'))],
    [sneakers]
  );

  const filtered = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = sneakers.filter((sneaker) => {
      const matchesSearch =
        query === '' ||
        sneaker.name?.toLowerCase().includes(query) ||
        sneaker.brand?.toLowerCase().includes(query) ||
        sneaker.colorway?.toLowerCase().includes(query);
      const matchesBrand = selectedBrand === 'all' || sneaker.brand === selectedBrand;
      const matchesSaved = !showSavedOnly || isSaved(sneaker.id);
      return matchesSearch && matchesBrand && matchesSaved;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    return list;
  }, [sneakers, searchTerm, selectedBrand, showSavedOnly, sortBy, isSaved]);

  // GSAP: Staggered Fade-Up for Collection Cards
  useGSAP(
    () => {
      if (!gridContainerRef.current) return;

      const cards = gridContainerRef.current.querySelectorAll('.card-item');
      if (cards.length === 0) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        gsap.set(cards, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.04,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gridContainerRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    },
    { scope: gridContainerRef, dependencies: [filtered.length, loading] }
  );

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleSavedFilter = () => {
    if (showSavedOnly) {
      searchParams.delete('saved');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ saved: '1' });
      scrollToCollection();
    }
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedBrand('all');
    setSortBy('featured');
    if (showSavedOnly) {
      searchParams.delete('saved');
      setSearchParams(searchParams);
    }
  };

  return (
    <Layout>
      <div className="space-y-24 -mt-4">
        <section
          className="relative grid min-h-[calc(100svh-7rem)] grid-cols-1 items-center gap-6 overflow-hidden py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10"
        >
          <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
          <div className="absolute inset-0 hero-radial pointer-events-none" />

          <div className="absolute -right-10 top-1/2 -translate-y-1/2 select-none pointer-events-none text-[clamp(7rem,20vw,18rem)] font-extrabold leading-none tracking-tighter text-white/[0.025] uppercase whitespace-nowrap">
            SV
          </div>

          <div
            className="relative z-10 order-1 flex h-[330px] w-full items-center justify-center sm:h-[430px] lg:order-2 lg:h-[520px]"
          >
            <GsapSneakerHero
              sneaker={featuredSneaker}
              currentIndex={Math.max(featuredIndex, 0)}
              total={featuredPairs.length}
              onPrevious={() => moveFeaturedPair(-1)}
              onNext={() => moveFeaturedPair(1)}
              onShuffle={shuffleFeaturedPair}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative z-20 order-2 mx-auto w-full max-w-xl space-y-6 px-4 text-center lg:order-1 lg:mx-0 lg:space-y-7 lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.07] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Visual search · smarter alternatives</span>
            </div>

            <h1 className="text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.06em] text-white sm:text-6xl md:text-7xl">
              Find your
              <br />
              next <span className="text-accent">pair.</span>
            </h1>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={featuredSneaker?.id || 'featured-loading'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="min-h-[82px] space-y-1"
              >
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {featuredSneaker?.brand || 'From the vault'}
                </p>
                <h2 className="line-clamp-2 text-base font-semibold leading-snug text-white sm:text-lg">
                  {featuredSneaker?.name || 'A new favorite is waiting'}
                </h2>
                {featuredSneaker?.price && (
                  <p className="font-mono text-sm text-neutral-300">
                    ₹{featuredSneaker.price.toLocaleString()}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <p className="max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base lg:mx-0">
              Scan a sneaker to discover visual matches, explore colorways, and find pairs that fit your budget.
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
              <Button
                onClick={() => navigate('/upload')}
                className="flex w-full items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-sm font-bold tracking-wide sm:w-auto"
              >
                <Camera className="w-4 h-4" />
                <span>Scan a Sneaker</span>
              </Button>
              <Button
                variant="secondary"
                onClick={scrollToCollection}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-surface-low px-7 py-3.5 text-sm text-white transition-all hover:border-accent/50 sm:w-auto"
              >
                <span>Browse Collection</span>
                <ArrowDown className="w-3.5 h-3.5 text-neutral-400" />
              </Button>
            </div>
          </motion.div>
        </section>

        {/* HONEST CATALOG COUNTER */}
        {(loading || sneakers.length > 0) && (
          <VaultCounter
            count={sneakers.length}
            loading={loading}
            label="SNEAKERS IN THE CATALOG"
          />
        )}

        {/* COLLECTION & SEARCH */}
        <section ref={collectionRef} className="space-y-8 pt-6">
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-neutral-400 font-mono text-xs uppercase tracking-widest mb-1">
                  CURATED CATALOG
                </p>
                <h2 className="text-2xl md:text-3xl text-white font-bold tracking-tight">
                  {showSavedOnly ? 'Saved Sneakers' : 'Explore Sneakers'}
                </h2>
              </div>
              <p className="text-neutral-400 text-xs font-mono">
                SHOWING {filtered.length} OF {sneakers.length} SNEAKERS
              </p>
            </div>

            {/* Search, Sort & Filters */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                <div className="md:col-span-3 relative">
                  <label htmlFor="catalog-search" className="sr-only">
                    Search sneakers by name, brand, or colorway
                  </label>
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                  <input
                    id="catalog-search"
                    type="text"
                    placeholder="Search by shoe name, brand, or colorway..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-surface-low border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40 transition-colors text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="catalog-sort" className="sr-only">
                    Sort sneakers
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-surface-low border border-white/10 rounded-lg px-3.5 py-2.5 text-white text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-white/40"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Brand & Saved Chips */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={toggleSavedFilter}
                  aria-pressed={showSavedOnly}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all ${
                    showSavedOnly
                      ? 'bg-accent text-black font-bold'
                      : 'bg-surface-low border border-white/10 text-neutral-300 hover:border-white/30'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-black' : ''}`} />
                  <span>Saved ({savedSneakers.length})</span>
                </button>

                {brands.map((brand) => (
                  <button
                    type="button"
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                    aria-pressed={selectedBrand === brand}
                    className={`px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all ${
                      selectedBrand === brand
                        ? 'bg-accent text-black font-bold'
                        : 'bg-surface-low border border-white/10 text-neutral-300 hover:border-white/30'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Grid Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center h-72 space-y-3">
              <Loader className="w-8 h-8 text-white animate-spin" />
              <p className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
                Loading sneakers...
              </p>
            </div>
          ) : error ? (
            <div className="bg-surface-low border border-error/30 rounded-xl p-6 text-center space-y-2">
              <p className="text-error font-mono text-xs uppercase tracking-wider font-bold">
                Failed to load sneakers
              </p>
              <p className="text-neutral-400 text-sm">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-surface-low border border-white/5 rounded-2xl space-y-4">
              <p className="font-mono text-white text-sm tracking-wider uppercase font-semibold">
                No sneakers found
              </p>
              <p className="text-neutral-400 text-sm max-w-sm mx-auto">
                {showSavedOnly
                  ? 'You have no saved sneakers matching these filters.'
                  : 'No shoes matched your search query. Try clearing the filters or searching another brand.'}
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={resetAllFilters}
                className="border border-white/15 bg-surface-container text-white"
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <div
              ref={gridContainerRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              {filtered.map((sneaker) => (
                <div key={sneaker.id} className="card-item">
                  <ShowroomCard
                    image={sneaker.image_url}
                    name={sneaker.name}
                    brand={sneaker.brand}
                    price={sneaker.price}
                    isSaved={isSaved(sneaker.id)}
                    onToggleSave={() => toggleSave(sneaker)}
                    onClick={() => navigate(`/sneaker/${sneaker.id}`)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
