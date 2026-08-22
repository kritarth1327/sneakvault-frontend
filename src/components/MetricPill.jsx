export default function MetricPill({
  label,
  value,
  icon: Icon,
  className = '',
}) {
  return (
    <div
      className={`bg-surface-container-high border border-outline-variant rounded-full px-4 py-2 flex items-center gap-2 ${className}`}
    >
      {Icon && <Icon className="w-4 h-4 text-primary" />}
      <span className="text-label-sm text-on-surface-variant uppercase">
        {label}
      </span>
      <span className="text-label-lg text-primary font-semibold">
        {value}
      </span>
    </div>
  );
}
