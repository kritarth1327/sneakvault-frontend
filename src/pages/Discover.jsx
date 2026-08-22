import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ShowroomCard from '../components/ShowroomCard';
import Input from '../components/Input';
import { useSneakers } from '../hooks/useSneakers';
import { Search, Loader } from 'lucide-react';

export default function Discover() {
  const navigate = useNavigate();
  const { sneakers, loading, error } = useSneakers();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');

  // Get unique brands
  const brands = ['all', ...new Set(sneakers.map((s) => s.brand || 'Unknown'))];

  // Filter sneakers
  const filtered = sneakers.filter((sneaker) => {
    const matchesSearch =
      searchTerm === '' ||
      sneaker.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sneaker.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === 'all' || sneaker.brand === selectedBrand;
    return matchesSearch && matchesBrand;
  });

  return (
    <Layout>
      <div className="space-y-stack-lg">
        {/* Header */}
        <div className="space-y-stack-md">
          <h1 className="text-display-lg-mobile md:text-display-lg text-primary font-bold">
            Discover premium sneakers
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-2xl">
            Browse our curated collection of sneakers from the finest brands.
            Upload an image to find similar matches instantly.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="space-y-stack-md">
          <div className="relative">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
            <Input
              placeholder="Search by name or brand..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>

          {/* Brand Filter */}
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`px-4 py-2 rounded-full text-label-sm transition-smooth ${
                  selectedBrand === brand
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {brand.charAt(0).toUpperCase() + brand.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-surface-container border border-error rounded-lg p-6 text-center">
            <p className="text-error text-body-md">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-on-surface-variant text-body-lg mb-4">
              No sneakers found matching your criteria.
            </p>
          </div>
        ) : (
          <>
            <p className="text-on-surface-variant text-body-md">
              Showing {filtered.length} of {sneakers.length} sneakers
            </p>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-stack-md">
              {filtered.map((sneaker) => (
                <div key={sneaker.id}>
                  <ShowroomCard
                    image={sneaker.image_url}
                    name={sneaker.name}
                    brand={sneaker.brand}
                    price={sneaker.price}
                    onClick={() => navigate(`/sneaker/${sneaker.id}`)}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
