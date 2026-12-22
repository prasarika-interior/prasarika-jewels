import { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import {
  CATEGORIES,
  GALLERY_ITEMS,
  SITE_INFO,
  type GalleryCategory,
  type GalleryFilter,
} from '../data/siteData';
import { useSiteData } from '../context/SiteContext';
import { SmartImage } from '../components/SmartImage';
import { MediaLightbox } from '../components/MediaLightbox';
import {
  getYouTubeThumbnailUrl,
  isVideoItem,
  isYouTubeShortsUrl,
  normalizeYouTubeUrl,
} from '../lib/mediaUtils';

interface GalleryPageProps {
  initialCategory?: GalleryFilter;
}

const FILTER_OPTIONS: GalleryFilter[] = ['All', ...CATEGORIES];

export function GalleryPage({ initialCategory = 'All' }: GalleryPageProps) {
  const { gallery, siteInfo } = useSiteData();
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>(initialCategory);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setActiveFilter(initialCategory);
  }, [initialCategory]);

  const activeItems = gallery.length > 0 ? gallery : GALLERY_ITEMS;
  const activeInfo = siteInfo ?? SITE_INFO;

  const filteredItems =
    activeFilter === 'All'
      ? activeItems
      : activeItems.filter((item) => item.category === (activeFilter as GalleryCategory));

  const handleFilterChange = (filter: GalleryFilter) => {
    setActiveFilter(filter);
    setLightboxIndex(null);
  };

  return (
    <div className="bg-[#FBF8F3] min-h-[75vh]">
      <section className="bg-[#360810] text-[#FBF8F3] py-16 md:py-20 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E8CF8A] tracking-wide mb-3">
            {activeInfo.shopName} · Showroom Gallery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FBF8F3]">
            Our Jewellery Gallery
          </h1>
          <p className="mt-4 text-base text-[#FBF8F3]/82 max-w-2xl leading-relaxed">
            Explore our latest gold, silver, bridal, and daily wear photographs and videos. Click any piece to view it in full size.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-8 border-b border-[#E4D9C8]">
          {FILTER_OPTIONS.map((filter) => {
            const count =
              filter === 'All'
                ? activeItems.length
                : activeItems.filter((item) => item.category === filter).length;
            const isSelected = activeFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleFilterChange(filter)}
                className={`px-4 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                  isSelected
                    ? 'bg-[#4A0D18] text-[#FBF8F3]'
                    : 'bg-white border border-[#E4D9C8] text-[#360810] hover:border-[#C89B3C]'
                }`}
              >
                {filter}{' '}
                <span
                  className={`ml-1 tabular-nums text-xs ${
                    isSelected ? 'text-[#E8CF8A]' : 'text-[#735A5E]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#360810]">
              No items in {activeFilter} yet
            </h2>
            <p className="mt-2 text-sm text-[#735A5E]">
              Please choose another category or add new items from the Admin panel.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredItems.map((item, idx) => {
              const isVideo = isVideoItem(item);
              const isShorts = isVideo && isYouTubeShortsUrl(item.src);
              const thumbSrc = isVideo ? getYouTubeThumbnailUrl(item.src) || '' : item.src;
              const watchHref = isVideo ? normalizeYouTubeUrl(item.src) : '';

              return (
                <article
                  key={item.id}
                  className="group bg-white rounded-xl overflow-hidden border border-[#E4D9C8] hover:border-[#C89B3C] transition-all duration-200 hover:-translate-y-0.5 shadow-sm flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#28060C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] block"
                    aria-label={isVideo ? `Play ${item.title}` : `View ${item.title}`}
                  >
                    <SmartImage
                      src={thumbSrc}
                      alt={item.title}
                      fallbackLabel={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {isVideo && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B0308]/75 via-[#1B0308]/35 to-[#1B0308]/20 flex flex-col items-center justify-center gap-2 transition-colors group-hover:bg-[#1B0308]/45">
                        <span className="w-16 h-16 rounded-full bg-[#FFD466] text-[#28060C] border-2 border-[#FFF3C4] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-transform duration-200 group-hover:scale-110">
                          <Play className="w-7 h-7 fill-current ml-1" />
                        </span>
                        <span className="text-xs font-semibold tracking-wide text-[#FFF6DC] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                          {isShorts ? 'Play Short' : 'Play Video'}
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-xs font-medium text-[#A67E2A] flex items-center gap-1.5">
                      <span>{item.category}</span>
                      {isVideo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{isShorts ? 'Short' : 'Video'}</span>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="mt-1 text-left font-serif text-xl font-semibold text-[#360810] line-clamp-1 group-hover:text-[#76192B] transition-colors focus:outline-none"
                    >
                      {item.title}
                    </button>

                    {isVideo && watchHref && (
                      <div className="mt-3 pt-2.5 border-t border-[#F2ECE2] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className="text-xs font-semibold text-[#4A0D18] hover:text-[#A67E2A] transition-colors"
                        >
                          Watch here
                        </button>
                        <a
                          href={watchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#A67E2A] hover:text-[#4A0D18] transition-colors whitespace-nowrap"
                        >
                          <span>Open on YouTube</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <MediaLightbox
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelect={setLightboxIndex}
      />
    </div>
  );
}
