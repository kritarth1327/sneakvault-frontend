import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ShowroomCard from '../components/ShowroomCard';
import MetricPill from '../components/MetricPill';
import Button from '../components/Button';
import { useRecommendations } from '../hooks/useRecommendations';
import { ArrowLeft, Zap, DollarSign, Target } from 'lucide-react';
import { transformSneaker } from '../utils/dataTransform';

export default function Results() {
  const navigate = useNavigate();
  const { recommendations, responseData } = useRecommendations();

  if (recommendations.length === 0 && !responseData?.matched_sneaker) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto text-center space-y-stack-md py-16">
          <h1 className="text-display-lg-mobile md:text-display-lg text-primary font-bold">
            No results found
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            Please upload an image to see recommendations.
          </p>
          <Button onClick={() => navigate('/upload')}>
            Upload an image
          </Button>
        </div>
      </Layout>
    );
  }

  const isCheapAlternatives = !!responseData?.matched_sneaker;
  const matchedSneaker = isCheapAlternatives ? transformSneaker(responseData.matched_sneaker) : null;
  const savingsRange = responseData?.savings_range;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-stack-lg">
        {/* Header */}
        <div className="space-y-stack-md">
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-smooth"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-body-md">Upload new image</span>
          </button>

          <h1 className="text-display-lg-mobile md:text-display-lg text-primary font-bold">
            AI Analysis Results
          </h1>

          {/* Metrics */}
          <div className="flex flex-wrap gap-2">
            {isCheapAlternatives ? (
              <>
                <MetricPill
                  label="Match Found"
                  value={matchedSneaker?.name || "Yes"}
                  icon={Target}
                />
                {savingsRange && (
                  <MetricPill
                    label="Potential Savings"
                    value={savingsRange}
                    icon={DollarSign}
                  />
                )}
                <MetricPill
                  label="Alternatives"
                  value={recommendations.length}
                />
              </>
            ) : (
              <>
                <MetricPill
                  label="Matches found"
                  value={recommendations.length}
                  icon={Zap}
                />
                <MetricPill
                  label="Top match"
                  value={Number(recommendations[0]?.similarity || 0).toFixed(2) + '%'}
                />
                <MetricPill
                  label="Analysis"
                  value="Complete"
                />
              </>
            )}
          </div>
        </div>

        {/* Matched Sneaker (Cheap Alternatives) */}
        {isCheapAlternatives && matchedSneaker && (
          <div className="bg-surface-container rounded-lg p-stack-md border border-primary/20 space-y-stack-md">
            <h2 className="text-headline-md text-primary font-semibold flex items-center gap-2">
              <Target className="w-6 h-6" /> Exact Match Found
            </h2>
            <div className="flex gap-stack-md items-start max-w-sm cursor-pointer" onClick={() => navigate(`/sneaker/${matchedSneaker.id}`)}>
               <ShowroomCard
                  image={matchedSneaker.image_url}
                  name={matchedSneaker.name}
                  brand={matchedSneaker.brand}
                  price={matchedSneaker.price}
                  similarity={responseData.matched_score}
               />
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div>
          <h2 className="text-headline-md text-on-surface font-semibold mb-stack-md">
            {isCheapAlternatives ? "Budget Alternatives" : "Recommended sneakers"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-stack-md">
            {recommendations.map((sneaker) => (
              <div key={sneaker.id} className="cursor-pointer">
                <ShowroomCard
                  image={sneaker.image_url}
                  name={sneaker.name}
                  brand={sneaker.brand}
                  price={sneaker.price}
                  similarity={sneaker.similarity}
                  onClick={() => navigate(`/sneaker/${sneaker.id}`)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-surface-container border border-outline-variant rounded-lg p-stack-md text-center space-y-stack-sm">
          <h3 className="text-headline-md text-primary font-semibold">
            Explore more
          </h3>
          <p className="text-body-md text-on-surface-variant">
            Browse our full collection or try uploading another image.
          </p>
          <div className="flex gap-stack-sm justify-center">
            <Button variant="secondary" onClick={() => navigate('/')}>
              Browse all sneakers
            </Button>
            <Button onClick={() => navigate('/upload')}>
              Upload again
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
