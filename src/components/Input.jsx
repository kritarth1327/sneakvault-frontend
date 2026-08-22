import { useState } from 'react';

export default function Input({
  label,
  value,
  onChange,
  placeholder = '',
  type = 'text',
  className = '',
  error = '',
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="relative w-full">
      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className={`input-base w-full ${error ? 'border-error text-error' : ''} ${className}`}
        {...props}
      />
      {label && (
        <label
          className={`label-text absolute left-0 transition-smooth origin-left pointer-events-none ${
            isFocused || value
              ? 'scale-75 -translate-y-5 text-primary'
              : 'text-on-surface-variant'
          }`}
        >
          {label}
        </label>
      )}
      {error && <p className="text-error text-label-sm mt-1">{error}</p>}
    </div>
  );
}
