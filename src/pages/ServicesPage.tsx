import { MessageCircle, Phone } from 'lucide-react';
import { SERVICES, SITE_INFO } from '../data/siteData';
import { useSiteData } from '../context/SiteContext';
import { SmartImage } from '../components/SmartImage';
import { buildWhatsAppHref, sanitizeTelHref } from '../lib/mediaUtils';

export function ServicesPage() {
  const { services, siteInfo } = useSiteData();
  const activeServices = services.length > 0 ? services : SERVICES;
  const activeInfo = siteInfo ?? SITE_INFO;

  return (
    <div className="bg-[#FBF8F3]">
      <section className="bg-[#360810] text-[#FBF8F3] py-16 md:py-20 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E8CF8A] tracking-wide mb-3">
            {activeInfo.shopName} · Services
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FBF8F3]">
            Our Jewellery Services
          </h1>
          <p className="mt-4 text-base text-[#FBF8F3]/82 max-w-2xl leading-relaxed">
            From pure gold and bridal sets to silver payals, honest old gold exchange, repair, and bespoke custom orders.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {activeServices.map((service, idx) => (
            <article
              key={service.id}
              className="bg-white rounded-xl overflow-hidden border border-[#E4D9C8] flex flex-col shadow-sm hover:border-[#C89B3C]/70 transition-colors"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#28060C]">
                <SmartImage
                  src={service.image}
                  alt={service.name}
                  fallbackLabel={service.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex flex-col flex-1">
                <span className="text-xs font-medium text-[#A67E2A] tabular-nums mb-1.5">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-[#360810]">
                  {service.name}
                </h2>
                <p className="mt-2.5 text-sm text-[#533C40] leading-relaxed flex-1">
                  {service.description}
                </p>

                <div className="mt-6 pt-4 border-t border-[#F2ECE2] flex items-center gap-3">
                  <a
                    href={sanitizeTelHref(activeInfo.contactNumber)}
                    className="inline-flex items-center justify-center gap-1.5 flex-1 px-3 py-2.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-xs font-semibold hover:bg-[#5E1221] transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      activeInfo.whatsappNumber || activeInfo.contactNumber,
                      `Namaste ${activeInfo.shopName}, I would like to enquire about ${service.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 flex-1 px-3 py-2.5 rounded-md border border-[#C89B3C] text-[#360810] text-xs font-semibold hover:bg-[#F2ECE2] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#A67E2A]" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
