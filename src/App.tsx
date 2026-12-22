import { useEffect, useState } from 'react';
import { Header, type PageRoute } from './components/Header';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteProvider, useSiteData } from './context/SiteContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import type { GalleryCategory, GalleryFilter } from './data/siteData';

const VALID_PAGES: PageRoute[] = ['home', 'about', 'services', 'gallery', 'contact', 'admin'];

function readPageFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (VALID_PAGES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  return 'home';
}

function AppShell() {
  const { siteInfo } = useSiteData();
  const [activePage, setActivePage] = useState<PageRoute>(readPageFromHash);
  const [galleryCategory, setGalleryCategory] = useState<GalleryFilter>('All');

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(readPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = `${siteInfo.shopName} | ${siteInfo.address}`;
  }, [siteInfo.shopName, siteInfo.address]);

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page === 'home' ? '' : page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGallery = (category?: GalleryCategory) => {
    setGalleryCategory(category || 'All');
    navigate('gallery');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#2E1A1E]">
      <Header activePage={activePage} shopName={siteInfo.shopName} onNavigate={navigate} />

      <main className="flex-1">
        {activePage === 'home' && <HomePage onOpenGallery={openGallery} />}
        {activePage === 'about' && (
          <AboutPage
            onNavigateGallery={() => openGallery()}
            onNavigateContact={() => navigate('contact')}
          />
        )}
        {activePage === 'services' && <ServicesPage />}
        {activePage === 'gallery' && <GalleryPage initialCategory={galleryCategory} />}
        {activePage === 'contact' && <ContactPage />}
        {activePage === 'admin' && <AdminPage />}
      </main>

      <Footer siteInfo={siteInfo} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <AppShell />
      </SiteProvider>
    </ErrorBoundary>
  );
}
