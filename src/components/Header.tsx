import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { SITE_INFO } from '../data/siteData';

export type PageRoute = 'home' | 'about' | 'services' | 'gallery' | 'contact' | 'admin';

interface HeaderProps {
  activePage: PageRoute;
  shopName?: string;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin' },
];

export function Header({ activePage, shopName = SITE_INFO.shopName, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#360810] border-b border-[#C89B3C]/35">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 md:h-[104px] flex items-center justify-between gap-4 sm:gap-6">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CF8A] rounded-lg"
          aria-label={`${shopName} Home`}
        >
          <BrandLogo shopName={shopName} size="header" />
        </button>

        <nav className="hidden md:flex items-center gap-7 lg:gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CF8A] rounded ${
                  isActive
                    ? 'text-[#E8CF8A]'
                    : 'text-[#FBF8F3]/85 hover:text-[#E8CF8A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#D9B65E]" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-md text-[#FBF8F3] border border-[#C89B3C]/40 hover:bg-[#4A0D18] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CF8A]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden bg-[#28060C] border-t border-[#C89B3C]/25 px-4 py-3"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left py-3 px-3 rounded-md text-base font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? 'text-[#E8CF8A] bg-[#4A0D18]/80'
                      : 'text-[#FBF8F3]/90 hover:bg-[#4A0D18]/50 hover:text-[#E8CF8A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
