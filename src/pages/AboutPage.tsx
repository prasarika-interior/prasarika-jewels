import { ArrowRight, Phone } from 'lucide-react';
import { HERO_DATA, IMAGES, SITE_INFO, WHY_CHOOSE_US } from '../data/siteData';
import { useSiteData } from '../context/SiteContext';
import { SmartImage } from '../components/SmartImage';
import { sanitizeTelHref } from '../lib/mediaUtils';

interface AboutPageProps {
  onNavigateGallery: () => void;
  onNavigateContact: () => void;
}

export function AboutPage({ onNavigateGallery, onNavigateContact }: AboutPageProps) {
  const { siteInfo, heroData } = useSiteData();
  const activeInfo = siteInfo ?? SITE_INFO;
  const activeHero = heroData ?? HERO_DATA;

  return (
    <div className="bg-[#FBF8F3]">
      {/* Header Band */}
      <section className="bg-[#360810] text-[#FBF8F3] py-16 md:py-20 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E8CF8A] tracking-wide mb-3">
            Our Story · {activeInfo.address}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FBF8F3] max-w-2xl">
            About {activeInfo.shopName}
          </h1>
          <p className="mt-4 text-base text-[#FBF8F3]/82 max-w-2xl leading-relaxed">
            A trusted family jewellery showroom dedicated to pure metals, honest billing, and warm personal service for every celebration.
          </p>
        </div>
      </section>

      {/* Main Story Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] rounded-xl overflow-hidden border border-[#E4D9C8] bg-[#28060C] shadow-sm">
              <SmartImage
                src={IMAGES.bridalKundan || activeHero.image}
                alt={`${activeInfo.shopName} craftsmanship`}
                fallbackLabel={activeInfo.shopName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#360810]">
              Built on Purity, Trust, and Family Values
            </h2>
            <div className="mt-5 space-y-4 text-base text-[#533C40] leading-relaxed">
              <p>
                At <strong className="font-semibold text-[#360810]">{activeInfo.shopName}</strong> in{' '}
                {activeInfo.address}, jewellery is more than an ornament—it is a family blessing passed from one generation to the next. Whether you are preparing for a wedding, celebrating a festival, or choosing a simple everyday chain, we guide every family with patience and care.
              </p>
              <p>
                We believe true trust begins with complete transparency. Every piece of gold and silver is weighed openly, making charges are clearly explained before billing, and old gold exchanges are assessed fairly right in front of you.
              </p>
              <p>
                From traditional bridal kundan sets and carved gold bangles to gleaming silver payals and lightweight daily wear, our showroom brings together timeless Indian craftsmanship suited to every budget and occasion.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onNavigateGallery}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-semibold hover:bg-[#5E1221] transition-colors"
              >
                <span>Browse Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={sanitizeTelHref(activeInfo.contactNumber)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#4A0D18]/35 text-[#4A0D18] text-sm font-semibold hover:bg-[#F2ECE2] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="tabular-nums">{activeInfo.contactNumber}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Our Promise Grid */}
      <section className="bg-[#F2ECE2] border-t border-[#E4D9C8] py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#360810]">
              Our Promise to Every Family
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div key={item.id} className="pt-5 border-t border-[#C89B3C]/60">
                <p className="text-xs font-medium text-[#A67E2A] tabular-nums mb-2">
                  0{idx + 1}.
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#360810]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#533C40] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[#E4D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#533C40]">
              Visit us at <strong className="text-[#360810]">{activeInfo.address}</strong> · Open{' '}
              <span className="tabular-nums font-medium text-[#360810]">{activeInfo.timing}</span>
            </p>
            <button
              type="button"
              onClick={onNavigateContact}
              className="text-sm font-semibold text-[#4A0D18] hover:text-[#A67E2A] transition-colors self-start sm:self-auto"
            >
              Get directions &amp; contact details →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
