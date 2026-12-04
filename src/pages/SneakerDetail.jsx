import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import ShowroomCard from '../components/ShowroomCard';
import AnimatedSection from '../components/AnimatedSection';
import { useSneaker } from '../hooks/useSneakers';
import { useRecommendations } from '../hooks/useRecommendations';
import { useSavedSneakers } from '../hooks/useSavedSneakers';
import {
  ArrowLeft,
  ExternalLink,
  TrendingUp,
  Loader,
  Sparkles,
  Bookmark,
  AlertCircle,
} from 'lucide-react';
import api from '../utils/api';
import { transformSneakers } from '../utils/dataTransform';

export default function SneakerDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sneaker, loading, error } = useSneaker(id);
  const { uploadImage } = useRecommendations();
  const { isSaved, toggleSave } = useSavedSneakers();

  const [similarSneakers, setSimilarSneakers] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [findingAlternatives, setFindingAlternatives] = useState(false);
  const [alternativesError, setAlternativesError] = useState(null);

  const fetchSimilarSneakers = useCallback(async () => {
    if (!sneaker?.brand) return;
    try {
      setSimilarLoading(true);
      const response = await api.get('/sneakers');
      const allSneakers = transformSneakers(response.data);

      const similar = allSneakers
        .filter((s) => s.brand === sneaker.brand && s.id !== sneaker.id)
        .slice(0, 4);

      setSimilarSneakers(similar);
    } catch {
      // Non-critical secondary shelf; fail quietly
    } finally {
      setSimilarLoading(false);
    }
  }, [sneaker?.brand, sneaker?.id]);

  useEffect(() => {
    fetchSimilarSneakers();
  }, [fetchSimilarSneakers]);

  const handleFindCheapAlternatives = async () => {
    if (!sneaker?.image_url) {
      navigate('/upload');
      return;
    }

    try {
      setFindingAlternatives(true);
      setAlternativesError(null);

      const response = await fetch(sneaker.image_url);
      if (!response.ok) {
        throw new Error('Could not load sneaker image for visual matching.');
      }
      const blob = await response.blob();
      const extension = blob.type?.split('/')[1] || 'jpg';
      const file = new File([blob], `${sneaker.id}.${extension}`, {
        type: blob.type || 'image/jpeg',
      });

      await uploadImage(file, {
        mode: 'alternatives',
        maxPrice: sneaker.price || null,
        sourceLabel: sneaker.name,
      });

      navigate('/results');
    } catch (err) {
      setAlternativesError(
        err.message || 'Unable to run visual alternatives search right now.'
      );
    } finally {
      setFindingAlternatives(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-80 space-y-3">
          <Loader className="w-8 h-8 text-white animate-spin" />
          <p className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
            Loading sneaker details...
          </p>
        </div>
      </Layout>
    );
  }

  if (error || !sneaker) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center space-y-5 py-20 bg-surface-low border border-white/10 rounded-2xl p-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors text-xs font-mono uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to collection</span>
          </button>

          <div className="bg-surface-container border border-error/30 rounded-xl p-5 text-center space-y-1">
            <p className="text-error font-mono text-xs uppercase tracking-wider font-bold">
              Sneaker not found
            </p>
            <p className="text-neutral-400 text-xs">
              {error || 'Unable to locate this sneaker entry.'}
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  const saved = isSaved(sneaker.id);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Navigation Breadcrumb */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors text-xs font-mono uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to collection</span>
        </button>

        {/* Main Sneaker Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Visual Showcase Card */}
          <div className="space-y-3">
            <div className="sneaker-image-stage relative aspect-square rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center p-8 group">
              {sneaker.image_url ? (
                <img
                  src={sneaker.image_url}
                  alt={sneaker.name}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="text-neutral-500 font-mono text-xs">
                  No image available
                </div>
              )}
            </div>

            {/* Spec Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface-low border border-white/10 rounded-xl p-3.5 space-y-1">
                <p className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">
                  Brand
                </p>
                <p className="text-white font-bold text-sm">{sneaker.brand}</p>
              </div>
              <div className="bg-surface-low border border-white/10 rounded-xl p-3.5 space-y-1">
                <p className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">
                  Colorway
                </p>
                <p className="text-white font-bold text-sm truncate">
                  {sneaker.colorway || 'Standard'}
                </p>
              </div>
            </div>
          </div>

          {/* Info & Valuation */}
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-surface-low border border-white/15 text-white text-[11px] font-mono uppercase tracking-wider">
                    {sneaker.brand}
                  </span>
                  {sneaker.isTrending && (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-surface-low border border-white/15 text-white text-[11px] font-mono uppercase tracking-wider">
                      <TrendingUp className="w-3 h-3 text-white" />
                      <span>Trending</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleSave(sneaker)}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${sneaker.name} from saved` : `Save ${sneaker.name}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-low border border-white/15 hover:border-white/40 text-xs font-mono text-white transition-colors"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white text-white' : ''}`} />
                  <span>{saved ? 'Saved' : 'Save Pair'}</span>
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight uppercase">
                {sneaker.name}
              </h1>

              {sneaker.description && (
                <p className="text-neutral-400 text-sm leading-relaxed pt-1">
                  {sneaker.description}
                </p>
              )}
            </div>

            {/* Price Box */}
            <div className="bg-surface-low border border-white/10 rounded-xl p-5 space-y-1">
              <p className="font-mono text-xs text-neutral-400 uppercase tracking-wider">
                ESTIMATED MARKET PRICE
              </p>
              <p className="text-3xl font-extrabold text-white font-mono tracking-tight">
                {sneaker.price ? `₹${sneaker.price.toLocaleString()}` : 'Unavailable'}
              </p>
              {sneaker.source && (
                <p className="text-[11px] font-mono text-neutral-500 pt-1 uppercase">
                  Source: {sneaker.source}
                </p>
              )}
            </div>

            {alternativesError && (
              <div
                role="alert"
                className="bg-surface-low border border-error/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs"
              >
                <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <p className="text-neutral-300">{alternativesError}</p>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2.5 pt-1">
              {sneaker.source_url && (
                <Button
                  onClick={() =>
                    window.open(sneaker.source_url, '_blank', 'noopener,noreferrer')
                  }
                  className="w-full bg-accent text-black font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 py-3.5 text-xs tracking-wider uppercase"
                >
                  <span>View Original Listing</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              )}

              <Button
                variant="secondary"
                onClick={handleFindCheapAlternatives}
                disabled={findingAlternatives}
                className="w-full border border-white/10 bg-surface-low text-neutral-200 hover:text-white py-3.5 flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
              >
                {findingAlternatives ? (
                  <>
                    <Loader className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>Finding Cheaper Alternatives...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    <span>Find Cheap Alternatives for this Shoe</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* More from Brand */}
        {similarSneakers.length > 0 && (
          <div className="space-y-5 pt-8 border-t border-white/10">
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">
              More from {sneaker.brand}
            </h2>

            {similarLoading ? (
              <div className="flex items-center justify-center h-40">
                <Loader className="w-6 h-6 text-white animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {similarSneakers.map((sim, idx) => (
                  <AnimatedSection key={sim.id} delay={idx * 0.04}>
                    <ShowroomCard
                      image={sim.image_url}
                      name={sim.name}
                      brand={sim.brand}
                      price={sim.price}
                      isSaved={isSaved(sim.id)}
                      onToggleSave={() => toggleSave(sim)}
                      onClick={() => {
                        navigate(`/sneaker/${sim.id}`);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  </AnimatedSection>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
