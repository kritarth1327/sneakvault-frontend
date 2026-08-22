import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import ShowroomCard from '../components/ShowroomCard';
import { useSneaker, useSneakers } from '../hooks/useSneakers';
import { ArrowLeft, ExternalLink, TrendingUp, Loader } from 'lucide-react';
import api from '../utils/api';
import { transformSneakers } from '../utils/dataTransform';

export default function SneakerDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sneaker, loading, error, refetch } = useSneaker(id);
  const [similarSneakers, setSimilarSneakers] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);

  // Fetch similar sneakers when current sneaker loads
  useEffect(() => {
    if (sneaker && sneaker.brand) {
      fetchSimilarSneakers();
    }
  }, [sneaker]);

  const fetchSimilarSneakers = async () => {
    try {
      setSimilarLoading(true);
      const response = await api.get('/sneakers');
      const allSneakers = transformSneakers(response.data);

      // Filter: same brand, different id, limited to 4
      const similar = allSneakers
        .filter((s) => s.brand === sneaker.brand && s.id !== sneaker.id)
        .slice(0, 4);

      setSimilarSneakers(similar);
    } catch (err) {
      console.error('Error fetching similar sneakers:', err);
    } finally {
      setSimilarLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Loader className="w-8 h-8 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  if (error || !sneaker) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-stack-md py-16">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-smooth"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-body-md">Back to sneakers</span>
          </button>

          <div className="bg-surface-container border border-error rounded-lg p-6 text-center">
            <p className="text-error text-body-md">
              {error || 'Sneaker not found'}
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-stack-lg">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-smooth"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-body-md">Back</span>
        </button>

        {/* Main Detail Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-lg">
          {/* Image Section */}
          <div className="flex flex-col gap-stack-md">
            <div className="aspect-square rounded-lg overflow-hidden border border-outline-variant bg-surface-lowest bg-spotlight flex items-center justify-center">
              {sneaker.image_url ? (
                <img
                  src={sneaker.image_url}
                  alt={sneaker.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-on-surface-variant text-body-md">
                  No image available
                </div>
              )}
              {/* Inner glow */}
              <div className="absolute inset-0 box-shadow-inner-glow pointer-events-none" />
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-stack-sm">
              <div className="bg-surface-container border border-outline-variant rounded-lg p-3">
                <p className="label-text text-on-surface-variant mb-1">Brand</p>
                <p className="text-body-md text-primary font-semibold">
                  {sneaker.brand}
                </p>
              </div>
              <div className="bg-surface-container border border-outline-variant rounded-lg p-3">
                <p className="label-text text-on-surface-variant mb-1">Colorway</p>
                <p className="text-body-md text-on-surface font-semibold">
                  {sneaker.colorway}
                </p>
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="space-y-stack-md">
            {/* Header */}
            <div className="space-y-stack-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h1 className="text-headline-lg text-primary font-bold leading-tight">
                    {sneaker.name}
                  </h1>
                </div>
                {sneaker.isTrending && (
                  <div className="flex items-center gap-1 px-3 py-1 bg-surface-container-high rounded-full">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-label-sm text-primary">Trending</span>
                  </div>
                )}
              </div>

              {sneaker.description && (
                <p className="text-body-md text-on-surface-variant">
                  {sneaker.description}
                </p>
              )}
            </div>

            {/* Price */}
            <div className="bg-surface-container border border-outline-variant rounded-lg p-4">
              <p className="label-text text-on-surface-variant mb-2">Market Value</p>
              <p className="text-headline-lg text-primary font-bold">
                ₹{sneaker.price?.toLocaleString()}
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-stack-sm">
              {sneaker.source_url && (
                <Button
                  onClick={() => window.open(sneaker.source_url, '_blank')}
                  className="w-full flex items-center justify-center gap-2"
                >
                  View Original Listing <ExternalLink className="w-4 h-4" />
                </Button>
              )}

              <Button
                variant="secondary"
                onClick={() => navigate('/')}
                className="w-full"
              >
                Browse More Sneakers
              </Button>
            </div>

            {/* AI Insights Placeholder */}
            <div className="bg-surface-container border border-outline-variant rounded-lg p-4 space-y-2">
              <p className="label-text text-on-surface-variant">AI Insights</p>
              <p className="text-body-md text-on-surface">
                Upload an image to get AI-powered recommendations for similar sneakers
              </p>
            </div>
          </div>
        </div>

        {/* Similar Sneakers Section */}
        {similarSneakers.length > 0 && (
          <div className="space-y-stack-md pt-stack-lg border-t border-outline-variant">
            <h2 className="text-headline-md text-on-surface font-semibold">
              More from {sneaker.brand}
            </h2>

            {similarLoading ? (
              <div className="flex items-center justify-center h-48">
                <Loader className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-stack-md">
                {similarSneakers.map((sim) => (
                  <ShowroomCard
                    key={sim.id}
                    image={sim.image_url}
                    name={sim.name}
                    brand={sim.brand}
                    price={sim.price}
                    onClick={() => navigate(`/sneaker/${sim.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
