import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { isVideoItem } from '../lib/mediaUtils';
import {
  GALLERY_ITEMS,
  HERO_DATA,
  SERVICES,
  SITE_INFO,
  type GalleryCategory,
  type GalleryItem,
  type HeroData,
  type ServiceItem,
  type SiteInfo,
} from '../data/siteData';

export interface SavePayload {
  siteInfo: SiteInfo;
  heroData: HeroData;
  services: ServiceItem[];
  gallery: GalleryItem[];
  deletedGalleryIds: string[];
}

interface SiteContextValue {
  siteInfo: SiteInfo;
  heroData: HeroData;
  services: ServiceItem[];
  gallery: GalleryItem[];
  isLoadingCloud: boolean;
  hasCloudSiteConfig: boolean;
  user: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  signInAdminGoogle: () => Promise<User>;
  signOutAdminGoogle: () => Promise<void>;
  saveAllToCloud: (payload: SavePayload) => Promise<void>;
  saveSingleSiteConfig: (siteInfo: SiteInfo, heroData: HeroData) => Promise<void>;
  deleteGalleryItemCloud: (id: string) => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const ALLOWED_CATEGORIES: GalleryCategory[] = ['Gold', 'Silver', 'Bridal', 'Daily Wear'];

export function SiteProvider({ children }: { children: ReactNode }) {
  const [siteInfo, setSiteInfo] = useState<SiteInfo>(SITE_INFO);
  const [heroData, setHeroData] = useState<HeroData>(HERO_DATA);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);
  const [hasCloudSiteConfig, setHasCloudSiteConfig] = useState(false);

  const [existingServiceIds, setExistingServiceIds] = useState<Set<string>>(new Set());
  const [existingGalleryIds, setExistingGalleryIds] = useState<Set<string>>(new Set());

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let configLoaded = false;
    let servicesLoaded = false;
    let galleryLoaded = false;

    const markReady = () => {
      if (configLoaded && servicesLoaded && galleryLoaded) {
        setIsLoadingCloud(false);
      }
    };

    const configRef = doc(db, 'siteConfig', 'main');
    const unsubConfig = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setHasCloudSiteConfig(true);
          setSiteInfo({
            shopName: typeof data.shopName === 'string' && data.shopName ? data.shopName : SITE_INFO.shopName,
            tagline: typeof data.tagline === 'string' ? data.tagline : SITE_INFO.tagline,
            address: typeof data.address === 'string' && data.address ? data.address : SITE_INFO.address,
            contactNumber:
              typeof data.contactNumber === 'string' && data.contactNumber
                ? data.contactNumber
                : SITE_INFO.contactNumber,
            whatsappNumber:
              typeof data.whatsappNumber === 'string' && data.whatsappNumber
                ? data.whatsappNumber
                : typeof data.contactNumber === 'string' && data.contactNumber
                  ? data.contactNumber
                  : SITE_INFO.whatsappNumber,
            timing: typeof data.timing === 'string' && data.timing ? data.timing : SITE_INFO.timing,
          });
          setHeroData({
            heading:
              typeof data.heroHeading === 'string' && data.heroHeading
                ? data.heroHeading
                : HERO_DATA.heading,
            subheading:
              typeof data.heroSubheading === 'string' && data.heroSubheading
                ? data.heroSubheading
                : HERO_DATA.subheading,
            image:
              typeof data.heroImage === 'string' && data.heroImage
                ? data.heroImage
                : HERO_DATA.image,
          });
        } else {
          setHasCloudSiteConfig(false);
        }
        configLoaded = true;
        markReady();
      },
      (error) => {
        console.warn('Could not read siteConfig from Firestore:', error.message);
        configLoaded = true;
        markReady();
      }
    );

    const servicesQuery = query(
      collection(db, 'services'),
      where('sortOrder', '>=', 0),
      limit(50)
    );
    const unsubServices = onSnapshot(
      servicesQuery,
      (snap) => {
        const ids = new Set<string>();
        const rows: ServiceItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          ids.add(docSnap.id);
          rows.push({
            id: docSnap.id,
            name: String(data.name ?? ''),
            description: String(data.description ?? ''),
            image: String(data.image ?? ''),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
          });
        });
        setExistingServiceIds(ids);
        if (rows.length > 0) {
          rows.sort((a, b) => a.sortOrder - b.sortOrder);
          setServices(rows);
        }
        servicesLoaded = true;
        markReady();
      },
      (error) => {
        console.warn('Could not read services from Firestore:', error.message);
        servicesLoaded = true;
        markReady();
      }
    );

    const galleryQuery = query(
      collection(db, 'gallery'),
      where('category', 'in', ALLOWED_CATEGORIES),
      limit(120)
    );
    const unsubGallery = onSnapshot(
      galleryQuery,
      (snap) => {
        const ids = new Set<string>();
        const rows: GalleryItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          ids.add(docSnap.id);
          const category = ALLOWED_CATEGORIES.includes(data.category as GalleryCategory)
            ? (data.category as GalleryCategory)
            : 'Gold';
          const rawSrc = String(data.src ?? '');
          const detectedVideo = isVideoItem({
            mediaType: typeof data.mediaType === 'string' ? data.mediaType : undefined,
            src: rawSrc,
          });
          rows.push({
            id: docSnap.id,
            title: String(data.title ?? ''),
            category,
            mediaType: detectedVideo ? 'video' : 'image',
            src: rawSrc,
            description: typeof data.description === 'string' ? data.description : '',
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
          });
        });
        setExistingGalleryIds(ids);
        if (rows.length > 0) {
          rows.sort((a, b) => a.sortOrder - b.sortOrder);
          setGallery(rows);
        }
        galleryLoaded = true;
        markReady();
      },
      (error) => {
        console.warn('Could not read gallery from Firestore:', error.message);
        galleryLoaded = true;
        markReady();
      }
    );

    return () => {
      unsubConfig();
      unsubServices();
      unsubGallery();
    };
  }, []);

  const isAuthorizedAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const signInAdminGoogle = useCallback(async (): Promise<User> => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const signOutAdminGoogle = useCallback(async (): Promise<void> => {
    await signOut(auth);
  }, []);

  const saveSingleSiteConfig = useCallback(
    async (nextSiteInfo: SiteInfo, nextHero: HeroData): Promise<void> => {
      const configRef = doc(db, 'siteConfig', 'main');
      const payload = {
        shopName: nextSiteInfo.shopName.trim().slice(0, 100),
        tagline: (nextSiteInfo.tagline || SITE_INFO.tagline).trim().slice(0, 200),
        address: nextSiteInfo.address.trim().slice(0, 200),
        contactNumber: nextSiteInfo.contactNumber.trim().slice(0, 30),
        whatsappNumber: (nextSiteInfo.whatsappNumber || nextSiteInfo.contactNumber).trim().slice(0, 30),
        timing: nextSiteInfo.timing.trim().slice(0, 100),
        heroHeading: nextHero.heading.trim().slice(0, 150),
        heroSubheading: nextHero.subheading.trim().slice(0, 300),
        heroImage: nextHero.image.trim().slice(0, 450000),
        ownerEmail: ADMIN_EMAIL,
        updatedAt: serverTimestamp(),
      };
      try {
        if (hasCloudSiteConfig) {
          await updateDoc(configRef, payload);
        } else {
          await setDoc(configRef, payload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
      }
    },
    [hasCloudSiteConfig]
  );

  const saveAllToCloud = useCallback(
    async (payload: SavePayload): Promise<void> => {
      const batch = writeBatch(db);
      const configRef = doc(db, 'siteConfig', 'main');

      const configData = {
        shopName: payload.siteInfo.shopName.trim().slice(0, 100),
        tagline: (payload.siteInfo.tagline || SITE_INFO.tagline).trim().slice(0, 200),
        address: payload.siteInfo.address.trim().slice(0, 200),
        contactNumber: payload.siteInfo.contactNumber.trim().slice(0, 30),
        whatsappNumber: (payload.siteInfo.whatsappNumber || payload.siteInfo.contactNumber)
          .trim()
          .slice(0, 30),
        timing: payload.siteInfo.timing.trim().slice(0, 100),
        heroHeading: payload.heroData.heading.trim().slice(0, 150),
        heroSubheading: payload.heroData.subheading.trim().slice(0, 300),
        heroImage: payload.heroData.image.trim().slice(0, 450000),
        ownerEmail: ADMIN_EMAIL,
        updatedAt: serverTimestamp(),
      };

      if (hasCloudSiteConfig) {
        batch.update(configRef, configData);
      } else {
        batch.set(configRef, configData);
      }

      payload.services.forEach((svc, idx) => {
        const cleanId = svc.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || `service-${idx}`;
        const svcRef = doc(db, 'services', cleanId);
        const commonFields = {
          name: svc.name.trim().slice(0, 100),
          description: svc.description.trim().slice(0, 400),
          image: svc.image.trim().slice(0, 450000),
          sortOrder: idx,
          updatedAt: serverTimestamp(),
        };
        if (existingServiceIds.has(cleanId)) {
          batch.update(svcRef, commonFields);
        } else {
          batch.set(svcRef, {
            id: cleanId,
            ...commonFields,
          });
        }
      });

      const currentIds = new Set<string>();
      payload.gallery.forEach((item, idx) => {
        const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || `item-${idx}`;
        currentIds.add(cleanId);
        const itemRef = doc(db, 'gallery', cleanId);
        const commonFields = {
          title: item.title.trim().slice(0, 120),
          category: ALLOWED_CATEGORIES.includes(item.category) ? item.category : 'Gold',
          mediaType: item.mediaType === 'video' ? 'video' : 'image',
          src: item.src.trim().slice(0, 450000),
          description: (item.description || '').trim().slice(0, 300),
          sortOrder: idx,
          updatedAt: serverTimestamp(),
        };
        if (existingGalleryIds.has(cleanId)) {
          batch.update(itemRef, commonFields);
        } else {
          batch.set(itemRef, {
            id: cleanId,
            ...commonFields,
            createdAt: serverTimestamp(),
          });
        }
      });

      payload.deletedGalleryIds.forEach((id) => {
        if (existingGalleryIds.has(id) && !currentIds.has(id)) {
          batch.delete(doc(db, 'gallery', id));
        }
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteConfig/services/gallery');
      }
    },
    [existingGalleryIds, existingServiceIds, hasCloudSiteConfig]
  );

  const deleteGalleryItemCloud = useCallback(
    async (id: string): Promise<void> => {
      if (!existingGalleryIds.has(id)) {
        setGallery((prev) => prev.filter((item) => item.id !== id));
        return;
      }
      try {
        await deleteDoc(doc(db, 'gallery', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
      }
    },
    [existingGalleryIds]
  );

  return (
    <SiteContext.Provider
      value={{
        siteInfo,
        heroData,
        services,
        gallery,
        isLoadingCloud,
        hasCloudSiteConfig,
        user,
        authReady,
        isAuthorizedAdmin,
        signInAdminGoogle,
        signOutAdminGoogle,
        saveAllToCloud,
        saveSingleSiteConfig,
        deleteGalleryItemCloud,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteProvider');
  }
  return ctx;
}
