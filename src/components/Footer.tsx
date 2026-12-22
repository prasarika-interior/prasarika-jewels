import { Clock, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { SITE_INFO, type SiteInfo } from '../data/siteData';
import type { PageRoute } from './Header';
import { sanitizeTelHref } from '../lib/mediaUtils';

interface FooterProps {
  siteInfo?: SiteInfo;
  onNavigate: (page: PageRoute) => void;
}

const QUICK_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin' },
];

export function Footer({ siteInfo = SITE_INFO, onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#28060C] text-[#FBF8F3] border-t border-[#C89B3C]/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CF8A] rounded-lg"
            >
              <BrandLogo shopName={siteInfo.shopName} size="footer" />
            </button>
            <p className="text-base font-medium text-[#F5DC93]/90 tracking-wide">
              {siteInfo.address}
            </p>
            <p className="text-sm text-[#FBF8F3]/80 leading-relaxed max-w-xs">
              Pure gold, silver, and bridal jewellery crafted with family trust and honest service.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-xl font-semibold text-[#E8CF8A] mb-4">Quick Links</h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-sm text-[#FBF8F3]/80 hover:text-[#E8CF8A] transition-colors whitespace-nowrap"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-xl font-semibold text-[#E8CF8A] mb-4">Visit Our Showroom</h3>
            <ul className="space-y-3 text-sm text-[#FBF8F3]/85">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D9B65E] shrink-0 mt-0.5" />
                <span>{siteInfo.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#D9B65E] shrink-0 mt-0.5" />
                <a
                  href={sanitizeTelHref(siteInfo.contactNumber)}
                  className="hover:text-[#E8CF8A] transition-colors tabular-nums"
                >
                  {siteInfo.contactNumber}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#D9B65E] shrink-0 mt-0.5" />
                <span className="tabular-nums">{siteInfo.timing}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C89B3C]/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FBF8F3]/60">
          <p>
            &copy; {new Date().getFullYear()} {siteInfo.shopName}. All rights reserved.
          </p>
          <p>{siteInfo.address}</p>
        </div>
      </div>
    </footer>
  );
}
