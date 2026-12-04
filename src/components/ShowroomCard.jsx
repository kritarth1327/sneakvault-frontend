import React from 'react';
import { Bookmark } from 'lucide-react';
import { formatSimilarity } from '../utils/dataTransform';

export default function ShowroomCard({
  image,
  name,
  brand,
  price,
  similarity,
  savingsAmount,
  isSaved = false,
  onToggleSave,
  onClick,
  className = '',
}) {
  const formattedSimilarity = formatSimilarity(similarity);

  return (
    <article className={`card-3d group relative ${className}`}>
      <div className="card-3d-inner bg-surface-low rounded-xl overflow-hidden border border-white/10 group-hover:border-white/25 transition-all duration-300">
        {/* Bookmark button as sibling to card action button (no nested interactive elements) */}
        {typeof onToggleSave === 'function' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={isSaved ? `Remove ${name} from saved` : `Save ${name}`}
            aria-pressed={isSaved}
            className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-accent hover:border-accent/70 transition-colors"
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isSaved ? 'fill-accent text-accent' : 'text-neutral-300'}`}
            />
          </button>
        )}

        <button
          type="button"
          onClick={onClick}
          aria-label={`View ${brand ? `${brand} ` : ''}${name}`}
          className="w-full text-left block focus:outline-none"
        >
          {/* Sneaker Image Container */}
          <div className="sneaker-image-stage relative w-full aspect-square flex items-center justify-center overflow-hidden p-6">
            {image ? (
              <img
                src={image}
                alt={name}
                loading="lazy"
                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-500 ease-out"
              />
            ) : (
              <div className="text-neutral-500 text-sm font-mono">No image</div>
            )}

            {/* Clean Gradient Shade at Bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />

            {/* Similarity Match Badge */}
            {formattedSimilarity && (
              <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md border border-white/20 rounded-full px-2.5 py-0.5">
                <span className="text-[11px] font-mono font-semibold text-white">
                  {formattedSimilarity} Match
                </span>
              </div>
            )}

            {/* Savings Badge */}
            {savingsAmount > 0 && (
              <div className="absolute bottom-3 right-3 bg-accent text-black rounded-full px-2.5 py-0.5 shadow">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                  Save ₹{savingsAmount.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Sneaker Details */}
          <div className="p-4 space-y-1.5 bg-surface-low border-t border-white/5">
            <p className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
              {brand}
            </p>
            <h3 className="text-sm font-semibold text-white line-clamp-1 group-hover:text-neutral-200 transition-colors">
              {name}
            </h3>
            {price !== null && price !== undefined ? (
              <p className="text-base font-bold text-white pt-0.5 font-sans">
                ₹{price.toLocaleString()}
              </p>
            ) : (
              <p className="text-xs font-mono text-neutral-500 pt-0.5">Price unavailable</p>
            )}
          </div>
        </button>
      </div>
    </article>
  );
}
