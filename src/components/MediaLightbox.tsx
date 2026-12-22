import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { GalleryItem } from '../data/siteData';
import { SmartImage } from './SmartImage';
import {
  getYouTubeEmbedUrl,
  isVideoItem,
  isYouTubeShortsUrl,
  normalizeYouTubeUrl,
} from '../lib/mediaUtils';

interface MediaLightboxProps {
  items: GalleryItem[];
  currentIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
}

export function MediaLightbox({ items, currentIndex, onClose, onSelect }: MediaLightboxProps) {
  useEffect(() => {
    if (currentIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onSelect((currentIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onSelect((currentIndex - 1 + items.length) % items.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [currentIndex, items.length, onClose, onSelect]);

  if (currentIndex === null || !items[currentIndex]) return null;

  const item = items[currentIndex];
  const isVideo = isVideoItem(item);
  const embedUrl = isVideo ? getYouTubeEmbedUrl(item.src, true) : null;
  const isShorts = isVideo && isYouTubeShortsUrl(item.src);
  const watchHref = isVideo ? normalizeYouTubeUrl(item.src) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B0308]/94 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        className={`relative w-full ${
          isShorts ? 'max-w-[440px]' : 'max-w-4xl'
        } bg-[#28060C] border border-[#D9B65E]/55 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-[#28060C]/90 border border-[#E8CF8A]/70 text-[#FBF8F3] hover:bg-[#4A0D18] flex items-center justify-center transition-colors"
          aria-label="Close preview"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Media Viewport */}
        <div
          className={`relative bg-[#140206] w-full flex items-center justify-center overflow-hidden ${
            isShorts
              ? 'aspect-[9/16] max-h-[70vh] mx-auto'
              : isVideo
                ? 'aspect-video'
                : 'aspect-[4/3] sm:aspect-[16/10]'
          }`}
        >
          {isVideo && embedUrl ? (
            <iframe
              key={embedUrl}
              src={embedUrl}
              title={item.title}
              className="w-full h-full border-0"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
            />
          ) : (
            <SmartImage
              src={item.src}
              alt={item.title}
              fallbackLabel={item.title}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Footer & Controls (kept cleanly below video so player clicks are never blocked) */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-[#28060C] border-t border-[#C89B3C]/25 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#FBF8F3] truncate">
                {item.title}
              </h3>
              <p className="text-xs text-[#E8CF8A]/90 mt-0.5 flex flex-wrap items-center gap-2">
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isVideo ? (isShorts ? 'YouTube Short' : 'YouTube Video') : 'Photograph'}
                </span>
                {item.description ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FBF8F3]/75">{item.description}</span>
                  </>
                ) : null}
              </p>
            </div>
            <span className="text-xs text-[#FBF8F3]/65 tabular-nums shrink-0">
              {currentIndex + 1} / {items.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {items.length > 1 ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect((currentIndex - 1 + items.length) % items.length)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#C89B3C]/45 text-xs font-medium text-[#FBF8F3] hover:bg-[#4A0D18] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelect((currentIndex + 1) % items.length)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#C89B3C]/45 text-xs font-medium text-[#FBF8F3] hover:bg-[#4A0D18] transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div />
            )}

            {watchHref && (
              <a
                href={watchHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#C89B3C] text-[#28060C] text-xs font-semibold hover:bg-[#E8CF8A] transition-colors whitespace-nowrap"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
