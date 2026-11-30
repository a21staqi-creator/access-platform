import { useState } from 'react';
import { Layers } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

export function MediaFrame({
  src,
  alt,
  title,
  aspectClass = 'aspect-video',
  className = '',
  priority = false,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || hasError;

  return (
    <div
      className={`relative overflow-hidden bg-[#090D16] border silver-hairline ${aspectClass} ${className}`}
    >
      {!showFallback ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      ) : (
        <div
          aria-label={alt}
          className="relative flex h-full w-full flex-col justify-between p-6 access-grid-bg bg-gradient-to-br from-[#0F1522] via-[#090D16] to-[#05070B]"
        >
          <div className="flex items-center justify-between">
            <span className="font-display-latin text-xs tracking-[0.18em] text-[#8892A4]">
              ACCESS ARCHITECTURE
            </span>
            <Layers className="h-5 w-5 text-[#C6F432]" aria-hidden="true" />
          </div>
          <svg
            viewBox="0 0 320 120"
            className="my-auto h-24 w-full opacity-60"
            aria-hidden="true"
          >
            <rect
              x="16"
              y="16"
              width="288"
              height="88"
              rx="8"
              fill="none"
              stroke="rgba(196,204,216,0.22)"
              strokeWidth="1"
            />
            <line
              x1="16"
              y1="52"
              x2="304"
              y2="52"
              stroke="rgba(196,204,216,0.14)"
              strokeWidth="1"
            />
            <line
              x1="112"
              y1="52"
              x2="112"
              y2="104"
              stroke="rgba(196,204,216,0.14)"
              strokeWidth="1"
            />
            <line
              x1="24"
              y1="34"
              x2="128"
              y2="34"
              stroke="#C6F432"
              strokeWidth="2"
            />
          </svg>
          {title ? (
            <p className="text-sm font-medium text-[#C4CCD8]">{title}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
