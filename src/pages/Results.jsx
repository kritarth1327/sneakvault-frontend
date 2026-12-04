import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ShowroomCard from '../components/ShowroomCard';
import MetricPill from '../components/MetricPill';
import Button from '../components/Button';
import AnimatedSection from '../components/AnimatedSection';
import { useRecommendations } from '../hooks/useRecommendations';
import { useSavedSneakers } from '../hooks/useSavedSneakers';
import { formatSimilarity, normalizeSimilarityScore, transformSneaker } from '../utils/dataTransform';
import { ArrowLeft, Zap, DollarSign, Target, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Results() {
  const navigate = useNavigate();
  const { recommendations, responseData, scanMeta } = useRecommendations();
  const { isSaved, toggleSave } = useSavedSneakers();

  if (recommendations.length === 0 && !responseData?.matched_sneaker) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center space-y-5 py-20 bg-surface-low border border-white/10 rounded-2xl p-8">
          <div className="w-12 h-12 rounded-xl bg-surface-container border border-white/10 mx-auto flex items-center justify-center text-white">
            <Target className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl text-white font-bold tracking-tight">
              No results to show
            </h1>
            <p className="text-neutral-400 text-xs">
              Upload a sneaker photo to view visual matches and budget alternatives, or browse the full collection.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <Button
              onClick={() => navigate('/upload')}
              className="bg-accent text-black font-bold hover:brightness-110 transition-all text-xs"
            >
              Upload a Photo
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/')}
              className="border border-white/15 bg-surface-container text-white text-xs"
            >
              Browse Collection
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const isCheapAlternatives = Boolean(responseData?.matched_sneaker) || scanMeta?.mode === 'alternatives';
  const matchedSneaker = responseData?.matched_sneaker
    ? transformSneaker(responseData.matched_sneaker)
    : null;
  const matchedScoreText = formatSimilarity(responseData?.matched_score);
  const topScoreRaw = isCheapAlternatives
    ? normalizeSimilarityScore(responseData?.matched_score)
    : normalizeSimilarityScore(recommendations[0]?.similarity);
  const isLowConfidence = topScoreRaw !== null && topScoreRaw < 60;
  const savingsRange = responseData?.savings_range;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Clean Header */}
        <div className="space-y-5 border-b border-white/10 pb-6">
          <button
            type="button"
            onClick={() => navigate('/upload')}
            className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors text-xs font-mono uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Upload New Photo</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1">
              <p className="text-neutral-400 font-mono text-xs uppercase tracking-wider">
                ANALYSIS COMPLETE
                {scanMeta?.maxPrice ? ` • MAX BUDGET ₹${scanMeta.maxPrice.toLocaleString()}` : ''}
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl text-white font-extrabold tracking-tight uppercase">
                {isCheapAlternatives ? 'Budget Alternatives' : 'Recommended Matches'}
              </h1>
            </div>

            {/* Metrics Ribbon */}
            <div className="flex flex-wrap gap-2">
              {isCheapAlternatives ? (
                <>
                  <MetricPill
                    label="Identified"
                    value={matchedSneaker?.brand || 'Match'}
                    icon={Target}
                  />
                  {savingsRange && (
                    <MetricPill
                      label="Savings"
                      value={savingsRange}
                      icon={DollarSign}
                    />
                  )}
                  <MetricPill
                    label="Alternatives"
                    value={`${recommendations.length} pairs`}
                  />
                </>
              ) : (
                <>
                  <MetricPill
                    label="Matches"
                    value={`${recommendations.length} found`}
                    icon={Zap}
                  />
                  {formatSimilarity(recommendations[0]?.similarity) && (
                    <MetricPill
                      label="Top Match"
                      value={formatSimilarity(recommendations[0]?.similarity)}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Low Confidence Guidance */}
        {isLowConfidence && (
          <div className="bg-surface-low border border-white/15 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-neutral-300 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="text-white font-semibold uppercase tracking-wider">
                  Moderate / Low Visual Confidence ({topScoreRaw.toFixed(1)}%)
                </p>
                <p className="text-neutral-400">
                  For sharper matches, try retaking the photo from a clean side profile with even lighting.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate('/upload')}
              className="border border-white/15 bg-surface-container text-white shrink-0 text-xs"
            >
              Retake Photo
            </Button>
          </div>
        )}

        {/* Highlighted Identified Sneaker (for Cheap Alternatives) */}
        {isCheapAlternatives && matchedSneaker && (
          <AnimatedSection className="bg-surface-low border border-white/15 rounded-2xl p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-white font-mono text-xs uppercase tracking-wider font-semibold">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Identified Reference Sneaker</span>
              </div>
              {matchedScoreText && (
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container border border-white/15 text-white text-xs font-mono font-medium">
                  {matchedScoreText} Match
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="sneaker-image-stage aspect-square max-w-sm rounded-xl overflow-hidden border border-white/10 flex items-center justify-center p-4">
                <img
                  src={matchedSneaker.image_url}
                  alt={matchedSneaker.name}
                  className="w-full h-full object-contain mix-blend-multiply hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="md:col-span-2 space-y-3">
                <p className="text-xs font-mono uppercase text-neutral-400 tracking-wider">
                  {matchedSneaker.brand}
                </p>
                <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                  {matchedSneaker.name}
                </h2>
                {matchedSneaker.price && (
                  <p className="text-2xl font-extrabold text-white font-mono">
                    ₹{matchedSneaker.price.toLocaleString()}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-neutral-400 max-w-lg leading-relaxed">
                  {matchedSneaker.description ||
                    'Target sneaker identified via visual silhouette and colorway embeddings. Lower-priced alternatives are ranked below.'}
                </p>
                <div className="pt-1">
                  <Button
                    onClick={() => navigate(`/sneaker/${matchedSneaker.id}`)}
                    className="bg-accent text-black font-bold hover:brightness-110 transition-all text-xs"
                  >
                    View Sneaker Details
                  </Button>
                </div>
              </div>
            </div>
          </AnimatedSection>
        )}

        {/* Results Grid */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h2 className="text-lg md:text-xl text-white font-bold tracking-tight uppercase">
              {isCheapAlternatives ? 'Cheaper Alternative Options' : 'Similar Sneakers'}
            </h2>
            <span className="font-mono text-xs text-neutral-400">
              {isCheapAlternatives
                ? 'RANKED BY VISUAL SIMILARITY + SAVINGS'
                : 'ORDERED BY VISUAL SIMILARITY'}
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="bg-surface-low border border-white/10 rounded-xl p-8 text-center space-y-3">
              <p className="text-white font-semibold text-sm uppercase font-mono">
                No alternatives found under this budget
              </p>
              <p className="text-neutral-400 text-xs max-w-md mx-auto">
                Try increasing your maximum budget or switching to Visual Matches to view all similar silhouettes regardless of price.
              </p>
              <Button
                size="sm"
                onClick={() => navigate('/upload')}
                className="bg-accent text-black font-bold text-xs"
              >
                Adjust Budget & Rescan
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {recommendations.map((sneaker, idx) => {
                const savingsAmount =
                  isCheapAlternatives && matchedSneaker?.price && sneaker.price
                    ? matchedSneaker.price - sneaker.price
                    : 0;

                return (
                  <AnimatedSection key={sneaker.id} delay={Math.min(idx * 0.04, 0.3)}>
                    <ShowroomCard
                      image={sneaker.image_url}
                      name={sneaker.name}
                      brand={sneaker.brand}
                      price={sneaker.price}
                      similarity={sneaker.similarity}
                      savingsAmount={savingsAmount > 0 ? savingsAmount : undefined}
                      isSaved={isSaved(sneaker.id)}
                      onToggleSave={() => toggleSave(sneaker)}
                      onClick={() => navigate(`/sneaker/${sneaker.id}`)}
                    />
                  </AnimatedSection>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="bg-surface-low border border-white/10 rounded-xl p-6 text-center space-y-3">
          <h3 className="text-base font-bold text-white uppercase tracking-tight">
            Looking for more sneakers?
          </h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Scan another sneaker or browse through all sneakers in our catalog.
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <Button
              variant="secondary"
              onClick={() => navigate('/')}
              className="border border-white/10 bg-surface-container text-neutral-300 hover:text-white text-xs"
            >
              Browse All
            </Button>
            <Button
              onClick={() => navigate('/upload')}
              className="bg-accent text-black font-bold hover:brightness-110 transition-all text-xs"
            >
              Scan Another Pair
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
