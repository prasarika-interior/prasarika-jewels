import { useState } from 'react';
import { ArrowRight, Award, HeartHandshake, Phone, Play, Repeat2, ShieldCheck } from 'lucide-react';
import {
  CATEGORY_CARDS,
  GALLERY_ITEMS,
  HERO_DATA,
  SITE_INFO,
  WHY_CHOOSE_US,
  type GalleryCategory,
  type GalleryItem,
} from '../data/siteData';
import { useSiteData } from '../context/SiteContext';
import { SmartImage } from '../components/SmartImage';
import { MediaLightbox } from '../components/MediaLightbox';
import { getYouTubeThumbnailUrl, isVideoItem, sanitizeTelHref } from '../lib/mediaUtils';

interface HomePageProps {
  onOpenGallery: (category?: GalleryCategory) => void;
}

const TRUST_ICONS = [Award, HeartHandshake, Repeat2, ShieldCheck];

export function HomePage({ onOpenGallery }: HomePageProps) {
  const { siteInfo, heroData, gallery } = useSiteData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeInfo = siteInfo ?? SITE_INFO;
  const activeHero = heroData ?? HERO_DATA;
  const sourceGallery = gallery.length > 0 ? gallery : GALLERY_ITEMS;

  // Featured Collection: 4 curated photos (prefer photos from each distinct category)
  const featuredItems: GalleryItem[] = [];
  const usedIds = new Set<string>();
  const preferredCategories: GalleryCategory[] = ['Gold', 'Bridal', 'Silver', 'Daily Wear'];

  preferredCategories.forEach((cat) => {
    const match = sourceGallery.find(
      (item) => item.category === cat && item.mediaType === 'image' && !usedIds.has(item.id)
    );
    if (match) {
      featuredItems.push(match);
      usedIds.add(match.id);
    }
  });

  for (const item of sourceGallery) {
    if (featuredItems.length >= 4) break;
    if (!usedIds.has(item.id)) {
      featuredItems.push(item);
      usedIds.add(item.id);
    }
  }

  return (
    <div className="bg-[#FBF8F3]">
      {/* Hero Section */}
      <section className="relative bg-[#360810] text-[#FBF8F3] overflow-hidden">
        <div className="relative min-h-[520px] md:min-h-[600px] lg:min-h-[640px] flex items-center">
          <div className="absolute inset-0">
            <SmartImage
              src={activeHero.image}
              alt={activeHero.heading}
              fallbackLabel={activeInfo.shopName}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#28060C]/92 via-[#360810]/72 to-[#28060C]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#28060C]/70 via-transparent to-[#28060C]/30" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 md:py-24">
            <div className="max-w-2xl">
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-[#F5DC93] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                  {activeInfo.shopName}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#D9B65E] text-xl">
                  ·
                </span>
                <span className="text-base sm:text-lg md:text-xl font-semibold tracking-wide text-[#FBF8F3]">
                  {activeInfo.address}
                </span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[#FBF8F3] tracking-tight">
                {activeHero.heading}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#FBF8F3]/88 leading-relaxed max-w-xl">
                {activeHero.subheading}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenGallery()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md bg-[#C89B3C] text-[#28060C] text-sm font-semibold tracking-wide hover:bg-[#D9B65E] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>View Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={sanitizeTelHref(activeInfo.contactNumber)}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md border border-[#E8CF8A]/80 text-[#FBF8F3] text-sm font-semibold tracking-wide hover:bg-[#4A0D18]/80 transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <Phone className="w-4 h-4 text-[#E8CF8A]" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Collection Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#360810]">
              Explore Our Collections
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#533C40]">
              Crafted pieces selected for weddings, festivals, and everyday wear.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenGallery()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A0D18] hover:text-[#A67E2A] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>See all designs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {CATEGORY_CARDS.map((card) => (
            <button
              key={card.category}
              type="button"
              onClick={() => onOpenGallery(card.category)}
              className="group text-left bg-white rounded-xl overflow-hidden border border-[#E4D9C8] hover:border-[#C89B3C]/70 transition-all duration-200 hover:-translate-y-0.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#28060C]">
                <SmartImage
                  src={card.image}
                  alt={card.label}
                  fallbackLabel={card.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl font-semibold text-[#360810] group-hover:text-[#76192B] transition-colors">
                  {card.label}
                </h3>
                <p className="mt-1 text-sm text-[#735A5E] leading-relaxed">{card.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-[#4A0D18] text-[#FBF8F3] py-16 md:py-22 border-y border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FBF8F3]">
              Why Choose Us
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#FBF8F3]/80">
              Generations of families in {activeInfo.address} rely on our honesty, purity, and care.
            </p>
            <div className="h-[1px] w-28 mx-auto mt-6 gold-hairline" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = TRUST_ICONS[idx % TRUST_ICONS.length];
              return (
                <div
                  key={item.id}
                  className="pt-6 border-t border-[#C89B3C]/35 flex flex-col gap-3"
                >
                  <Icon className="w-6 h-6 text-[#E8CF8A] stroke-[1.6]" />
                  <h3 className="font-serif text-2xl font-semibold text-[#FBF8F3]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#FBF8F3]/78 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Collection — 4 Photos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#360810]">
              Featured Collection
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#533C40]">
              Handpicked highlights from our latest showroom displays.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenGallery()}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-[#4A0D18]/30 text-sm font-semibold text-[#4A0D18] hover:bg-[#4A0D18] hover:text-[#FBF8F3] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            View Full Gallery
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {featuredItems.map((item, idx) => {
            const isVideo = isVideoItem(item);
            const thumbSrc = isVideo ? getYouTubeThumbnailUrl(item.src) || '' : item.src;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group text-left bg-white rounded-xl overflow-hidden border border-[#E4D9C8] hover:border-[#C89B3C]/70 transition-all duration-200 hover:-translate-y-0.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#28060C]">
                  <SmartImage
                    src={thumbSrc}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {isVideo && (
                    <div className="absolute inset-0 bg-[#1B0308]/40 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-[#FFD466] text-[#28060C] border-2 border-[#FFF3C4] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#A67E2A] tracking-wide">
                    {item.category}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#360810] line-clamp-1">
                    {item.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <MediaLightbox
        items={featuredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelect={setLightboxIndex}
      />
    </div>
  );
}
