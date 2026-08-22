export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) {
  const baseStyles = 'font-semibold transition-smooth rounded-lg disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary text-on-primary hover:bg-opacity-90 active:scale-95',
    secondary: 'border border-outline-variant text-on-surface hover:border-primary hover:text-primary',
    ghost: 'text-on-surface hover:bg-surface-container-high',
  };

  const sizes = {
    sm: 'px-4 py-2 text-label-lg',
    md: 'px-6 py-3 text-body-md',
    lg: 'px-8 py-4 text-body-lg',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
