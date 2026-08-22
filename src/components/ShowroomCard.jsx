export default function ShowroomCard({
  image,
  name,
  brand,
  price,
  similarity,
  onClick,
  className = '',
}) {
  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer transition-smooth ${className}`}
    >
      {/* Card Container */}
      <div className="bg-surface-low rounded-lg overflow-hidden border border-outline-variant hover:border-primary transition-smooth">
        {/* Image Container with spotlight effect */}
        <div className="relative w-full aspect-square bg-surface-lowest flex items-center justify-center overflow-hidden bg-spotlight">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
            />
          ) : (
            <div className="text-on-surface-variant text-body-md">No image</div>
          )}
          
          {/* Inner glow effect */}
          <div className="absolute inset-0 box-shadow-inner-glow pointer-events-none" />

          {/* Similarity Badge */}
          {similarity !== undefined && (
            <div className="absolute top-4 right-4 bg-surface-container-high border border-outline-variant rounded-full px-3 py-1">
              <span className="text-label-sm text-primary">
                {Number(similarity).toFixed(2)}%
              </span>
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="p-4 bg-surface-container border-t border-outline-variant">
          <p className="text-label-sm text-on-surface-variant uppercase mb-1">
            {brand}
          </p>
          <h3 className="text-body-md text-on-surface font-semibold mb-2 line-clamp-2">
            {name}
          </h3>
          {price && (
            <p className="text-headline-md text-primary font-semibold">
              ₹{price.toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
