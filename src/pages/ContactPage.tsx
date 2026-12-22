import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE_INFO } from '../data/siteData';
import { useSiteData } from '../context/SiteContext';
import { buildWhatsAppHref, sanitizeTelHref } from '../lib/mediaUtils';

export function ContactPage() {
  const { siteInfo } = useSiteData();
  const activeInfo = siteInfo ?? SITE_INFO;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${activeInfo.shopName}, ${activeInfo.address}`
  )}`;

  return (
    <div className="bg-[#FBF8F3] min-h-[75vh]">
      <section className="bg-[#360810] text-[#FBF8F3] py-16 md:py-20 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E8CF8A] tracking-wide mb-3">
            Visit or Call Us
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FBF8F3]">
            Contact {activeInfo.shopName}
          </h1>
          <p className="mt-4 text-base text-[#FBF8F3]/82 max-w-2xl leading-relaxed">
            Visit our family showroom in {activeInfo.address} or reach out directly by phone or WhatsApp for designs, bridal consultations, and gold exchange.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Contact Details */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4D9C8] p-7 sm:p-10 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-[#360810] mb-8">
                Showroom Details
              </h2>

              <dl className="divide-y divide-[#F2ECE2]">
                <div className="py-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-full bg-[#FBF8F3] border border-[#E4D9C8] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#4A0D18]" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#A67E2A]">Address</dt>
                    <dd className="mt-1 font-serif text-2xl font-semibold text-[#360810]">
                      {activeInfo.address}
                    </dd>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-full bg-[#FBF8F3] border border-[#E4D9C8] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#4A0D18]" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#A67E2A]">
                      Contact Number
                    </dt>
                    <dd className="mt-1 font-serif text-2xl font-semibold text-[#360810] tabular-nums">
                      <a
                        href={sanitizeTelHref(activeInfo.contactNumber)}
                        className="hover:text-[#76192B] transition-colors"
                      >
                        {activeInfo.contactNumber}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-full bg-[#FBF8F3] border border-[#E4D9C8] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-[#4A0D18]" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#A67E2A]">
                      Shop Timing
                    </dt>
                    <dd className="mt-1 font-serif text-2xl font-semibold text-[#360810] tabular-nums">
                      {activeInfo.timing}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E4D9C8] flex flex-col sm:flex-row gap-4">
              <a
                href={sanitizeTelHref(activeInfo.contactNumber)}
                className="inline-flex items-center justify-center gap-2.5 flex-1 px-6 py-3.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-semibold hover:bg-[#5E1221] transition-colors min-h-[48px]"
              >
                <Phone className="w-4 h-4 text-[#E8CF8A]" />
                <span>Call Now</span>
              </a>
              <a
                href={buildWhatsAppHref(
                  activeInfo.whatsappNumber || activeInfo.contactNumber,
                  `Namaste ${activeInfo.shopName}, I would like to enquire about your jewellery collection.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 flex-1 px-6 py-3.5 rounded-md bg-[#C89B3C] text-[#28060C] text-sm font-semibold hover:bg-[#D9B65E] transition-colors min-h-[48px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Showroom Visit Card */}
          <div className="lg:col-span-5 bg-[#4A0D18] text-[#FBF8F3] rounded-xl border border-[#C89B3C]/40 p-7 sm:p-10 flex flex-col justify-between shadow-sm">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-[#E8CF8A]">
                Plan Your Visit
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#FBF8F3]/82 leading-relaxed">
                We welcome walk-in visits throughout the week during showroom hours. For bridal shopping or custom design discussions, feel free to call ahead so we can prepare a dedicated tray for your family.
              </p>

              <div className="mt-8 pt-6 border-t border-[#C89B3C]/25 space-y-3 text-sm text-[#FBF8F3]/88">
                <p>
                  <span className="text-[#E8CF8A] font-medium">Location:</span> {activeInfo.address}
                </p>
                <p className="tabular-nums">
                  <span className="text-[#E8CF8A] font-medium">Hours:</span> {activeInfo.timing}
                </p>
                <p className="tabular-nums">
                  <span className="text-[#E8CF8A] font-medium">Phone:</span>{' '}
                  {activeInfo.contactNumber}
                </p>
              </div>
            </div>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-[#E8CF8A]/70 text-[#FBF8F3] text-sm font-semibold hover:bg-[#360810] transition-colors min-h-[46px]"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-4 h-4 text-[#E8CF8A]" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
