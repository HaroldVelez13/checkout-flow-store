/**
 * ImageWithFallback - robust image component with guaranteed fallback.
 * Tries the primary src first; on error falls back to /logo-w-bag-512.png
 * and disables further error handling to prevent loops.
 * Prevents re-falling back if already on the fallback image.
 */

import { useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className,
  fallbackSrc = '/logo-w-bag-512.png',
}: ImageWithFallbackProps) {
  const [isFallback, setIsFallback] = useState(false);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget as HTMLImageElement;
    if (!isFallback && target.src !== fallbackSrc) {
      setIsFallback(true);
      target.src = fallbackSrc;
      target.onerror = null;
    }
  };

  return (
    <img
      src={isFallback ? fallbackSrc : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}

export default ImageWithFallback;
