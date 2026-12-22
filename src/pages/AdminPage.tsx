import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link as LinkIcon,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import {
  ADMIN_PASSCODE,
  CATEGORIES,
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
import { useSiteData } from '../context/SiteContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import { SmartImage } from '../components/SmartImage';
import {
  compressImageFile,
  extractYouTubeId,
  getYouTubeThumbnailUrl,
  normalizeYouTubeUrl,
} from '../lib/mediaUtils';

type AdminTab = 'shop' | 'hero' | 'gallery' | 'services';

interface DualImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  previewAspect?: string;
}

function DualImageField({
  label,
  value,
  onChange,
  previewAspect = 'aspect-[4/3]',
}: DualImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not load image file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const displayLinkValue = value.startsWith('data:image/') ? '' : value;

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-[#360810]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div
          className={`w-full sm:w-44 shrink-0 ${previewAspect} rounded-lg overflow-hidden border border-[#E4D9C8] bg-[#28060C]`}
        >
          <SmartImage
            src={value}
            alt={label}
            fallbackLabel="Preview"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 w-full space-y-3">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-medium hover:bg-[#5E1221] disabled:opacity-60 transition-colors min-h-[42px]"
            >
              <Upload className="w-4 h-4 text-[#E8CF8A]" />
              <span>{uploading ? 'Processing photo...' : 'Upload Photo (Mobile / Laptop)'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#533C40]">
              <LinkIcon className="w-3.5 h-3.5 text-[#A67E2A]" />
              <span>Or paste image link</span>
            </div>
            <input
              type="url"
              value={displayLinkValue}
              onChange={(e) => {
                setUploadError('');
                onChange(e.target.value);
              }}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
            />
          </div>

          {value.startsWith('data:image/') && (
            <p className="text-xs text-[#533C40]">
              Uploaded photo ready. Click <strong>Save</strong> to store permanently in Firebase cloud.
            </p>
          )}
          {uploadError && <p className="text-xs text-red-700 font-medium">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}

const SESSION_UNLOCK_KEY = 'prasarika_admin_unlocked';

export function AdminPage() {
  const {
    siteInfo,
    heroData,
    services,
    gallery,
    user,
    isAuthorizedAdmin,
    signInAdminGoogle,
    signOutAdminGoogle,
    saveAllToCloud,
  } = useSiteData();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_UNLOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('shop');

  // Local editable drafts
  const [draftSiteInfo, setDraftSiteInfo] = useState<SiteInfo>(siteInfo ?? SITE_INFO);
  const [draftHero, setDraftHero] = useState<HeroData>(heroData ?? HERO_DATA);
  const [draftServices, setDraftServices] = useState<ServiceItem[]>(
    services.length > 0 ? services : SERVICES
  );
  const [draftGallery, setDraftGallery] = useState<GalleryItem[]>(
    gallery.length > 0 ? gallery : GALLERY_ITEMS
  );
  const [deletedGalleryIds, setDeletedGalleryIds] = useState<string[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Add new gallery photo/video form
  const [newMode, setNewMode] = useState<'none' | 'image' | 'video'>('none');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<GalleryCategory>('Gold');
  const [newDescription, setNewDescription] = useState('');
  const [newSrc, setNewSrc] = useState('');
  const [newFormError, setNewFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [focusGalleryId, setFocusGalleryId] = useState<string | null>(null);
  const galleryItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const galleryTitleRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!focusGalleryId || activeTab !== 'gallery') return;
    const card = galleryItemRefs.current[focusGalleryId];
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const titleInput = galleryTitleRefs.current[focusGalleryId];
    if (titleInput) {
      titleInput.focus();
    }
    setFocusGalleryId(null);
  }, [focusGalleryId, activeTab, draftGallery.length]);

  // Sync incoming cloud state when user has no unsaved local edits
  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraftSiteInfo(siteInfo);
      setDraftHero(heroData);
      setDraftServices(services);
      setDraftGallery(gallery);
    }
  }, [siteInfo, heroData, services, gallery, hasUnsavedChanges]);

  const markDirty = () => {
    setHasUnsavedChanges(true);
    setSaveMessage('');
    setSaveError('');
  };

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setPasscodeError('');
      try {
        sessionStorage.setItem(SESSION_UNLOCK_KEY, 'true');
      } catch {
        // ignore storage errors
      }
    } else {
      setPasscodeError('Incorrect password. Please enter the admin password.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasscode('');
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleGoogleSignIn = async () => {
    setSaveError('');
    setAuthMessage('');
    try {
      const signedInUser = await signInAdminGoogle();
      if (signedInUser.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setAuthMessage(
          `Signed in as ${signedInUser.email}. Cloud saving requires the shop owner Google account (${ADMIN_EMAIL}).`
        );
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Google sign-in was cancelled.');
    }
  };

  const handleSave = async () => {
    setSaveMessage('');
    setSaveError('');

    if (!draftSiteInfo.shopName.trim() || !draftSiteInfo.address.trim()) {
      setSaveError('Shop name and address cannot be empty.');
      return;
    }
    if (!draftHero.heading.trim() || !draftHero.image.trim()) {
      setSaveError('Hero heading and hero photo are required.');
      return;
    }

    for (let i = 0; i < draftGallery.length; i++) {
      const item = draftGallery[i];
      if (!item.title.trim()) {
        setActiveTab('gallery');
        setFocusGalleryId(item.id);
        setSaveError(`Please enter a Title for Gallery Item #${i + 1}.`);
        return;
      }
      if (item.mediaType === 'video') {
        if (!extractYouTubeId(item.src)) {
          setActiveTab('gallery');
          setFocusGalleryId(item.id);
          setSaveError(
            `Please enter a valid YouTube or YouTube Shorts link for "${item.title.trim() || `Gallery Item #${i + 1}`}".`
          );
          return;
        }
      } else if (!item.src.trim()) {
        setActiveTab('gallery');
        setFocusGalleryId(item.id);
        setSaveError(`Please upload a photo or paste an image link for "${item.title.trim()}".`);
        return;
      }
    }

    const normalizedGallery: GalleryItem[] = draftGallery.map((item) =>
      item.mediaType === 'video'
        ? { ...item, src: normalizeYouTubeUrl(item.src) }
        : item
    );

    setSaving(true);
    try {
      let authorized = isAuthorizedAdmin;
      if (!authorized) {
        const signedIn = await signInAdminGoogle();
        authorized = Boolean(
          signedIn.emailVerified && signedIn.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
        );
        if (!authorized) {
          setSaveError(
            `Please sign in with the shop owner Google account (${ADMIN_EMAIL}) to save changes to Firebase cloud.`
          );
          setSaving(false);
          return;
        }
      }

      await saveAllToCloud({
        siteInfo: draftSiteInfo,
        heroData: draftHero,
        services: draftServices,
        gallery: normalizedGallery,
        deletedGalleryIds,
      });

      setDraftGallery(normalizedGallery);

      setDeletedGalleryIds([]);
      setHasUnsavedChanges(false);
      setSaveMessage('Saved successfully');
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save changes to Firebase cloud. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddYouTubeVideo = () => {
    const id = `video-${Date.now()}`;
    const newItem: GalleryItem = {
      id,
      title: '',
      category: 'Gold',
      mediaType: 'video',
      src: '',
      description: '',
      sortOrder: draftGallery.length,
    };
    setNewMode('none');
    setDraftGallery((prev) => [...prev, newItem]);
    markDirty();
    setFocusGalleryId(id);
  };

  const handleAddGalleryItem = () => {
    setNewFormError('');
    if (!newTitle.trim()) {
      setNewFormError('Please enter a name for this item.');
      return;
    }
    if (newMode === 'image') {
      if (!newSrc.trim()) {
        setNewFormError('Please upload a photo or paste an image link.');
        return;
      }
    } else if (newMode === 'video') {
      if (!extractYouTubeId(newSrc)) {
        setNewFormError('Please paste a valid YouTube or YouTube Shorts link.');
        return;
      }
    }

    const id = `${newMode === 'video' ? 'video' : 'photo'}-${Date.now()}`;
    const newItem: GalleryItem = {
      id,
      title: newTitle.trim(),
      category: newCategory,
      mediaType: newMode === 'video' ? 'video' : 'image',
      src: newMode === 'video' ? normalizeYouTubeUrl(newSrc) : newSrc.trim(),
      description: newDescription.trim(),
      sortOrder: draftGallery.length,
    };

    setDraftGallery((prev) => [...prev, newItem]);
    setNewTitle('');
    setNewDescription('');
    setNewSrc('');
    setNewMode('none');
    markDirty();
    setFocusGalleryId(id);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setDraftGallery((prev) => prev.filter((item) => item.id !== id));
    setDeletedGalleryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setConfirmDeleteId(null);
    markDirty();
  };

  const updateGalleryItem = (id: string, patch: Partial<GalleryItem>) => {
    setDraftGallery((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    markDirty();
  };

  const updateService = (id: string, patch: Partial<ServiceItem>) => {
    setDraftServices((prev) =>
      prev.map((svc) => (svc.id === id ? { ...svc, ...patch } : svc))
    );
    markDirty();
  };

  if (!unlocked) {
    return (
      <div className="bg-[#FBF8F3] min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-xl border border-[#E4D9C8] p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#4A0D18] text-[#E8CF8A] flex items-center justify-center mx-auto mb-5">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#360810] text-center">
            Admin Panel
          </h1>
          <p className="mt-2 text-sm text-[#533C40] text-center">
            Enter the admin password to manage {siteInfo.shopName}.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#360810] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setPasscodeError('');
                  }}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 pr-11 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#735A5E] hover:text-[#360810]"
                  aria-label={showPasscode ? 'Hide password' : 'Show password'}
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passcodeError && (
                <p className="mt-2 text-xs text-red-700 font-medium">{passcodeError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-semibold hover:bg-[#5E1221] transition-colors min-h-[46px]"
            >
              Unlock Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FBF8F3] min-h-[80vh] pb-16">
      {/* Top Admin Header */}
      <section className="bg-[#360810] text-[#FBF8F3] py-10 border-b border-[#C89B3C]/35">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FBF8F3]">
              Website Admin Panel
            </h1>
            <p className="mt-1 text-sm text-[#FBF8F3]/78">
              Edit shop details, hero banner, gallery photos/videos, and services. All changes save to Firebase cloud.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C89B3C] text-[#28060C] text-sm font-semibold hover:bg-[#D9B65E] disabled:opacity-60 transition-colors min-h-[44px]"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-md border border-[#E8CF8A]/50 text-[#FBF8F3] text-sm font-medium hover:bg-[#4A0D18] transition-colors min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Firebase Cloud Account Bar */}
        <div className="bg-white rounded-xl border border-[#E4D9C8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#533C40]">
            {isAuthorizedAdmin ? (
              <p className="flex items-center gap-2 text-[#2E1A1E]">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Connected to Firebase Cloud as <strong>{user?.email}</strong>
                </span>
              </p>
            ) : (
              <p>
                To save permanently to Firebase cloud, sign in with the shop owner Google account (
                <strong>{ADMIN_EMAIL}</strong>).
              </p>
            )}
            {authMessage && <p className="mt-1 text-xs text-amber-800">{authMessage}</p>}
          </div>

          {isAuthorizedAdmin ? (
            <button
              type="button"
              onClick={() => void signOutAdminGoogle()}
              className="px-4 py-2 rounded-md border border-[#E4D9C8] text-xs font-semibold text-[#360810] hover:bg-[#F2ECE2] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Sign out Google
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="px-4 py-2.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-xs font-semibold hover:bg-[#5E1221] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {/* Save Feedback Banner */}
        {saveMessage && (
          <div
            role="status"
            className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg px-5 py-3.5 flex items-center gap-2.5 text-sm font-semibold"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}
        {saveError && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-900 rounded-lg px-5 py-3.5 text-sm font-medium"
          >
            {saveError}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E4D9C8] pb-4">
          {(
            [
              { id: 'shop', label: 'Shop Info' },
              { id: 'hero', label: 'Hero Banner' },
              { id: 'gallery', label: `Gallery (${draftGallery.length})` },
              { id: 'services', label: `Services (${draftServices.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap min-h-[42px] ${
                  active
                    ? 'bg-[#4A0D18] text-[#FBF8F3]'
                    : 'bg-white border border-[#E4D9C8] text-[#360810] hover:border-[#C89B3C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Shop Info */}
        {activeTab === 'shop' && (
          <div className="bg-white rounded-xl border border-[#E4D9C8] p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#360810]">
                Shop Details
              </h2>
              <p className="text-sm text-[#735A5E] mt-1">
                Changes appear in the header, footer, home page, and contact page.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Shop Name
                </label>
                <input
                  type="text"
                  value={draftSiteInfo.shopName}
                  onChange={(e) => {
                    setDraftSiteInfo((prev) => ({ ...prev, shopName: e.target.value }));
                    markDirty();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={draftSiteInfo.address}
                  onChange={(e) => {
                    setDraftSiteInfo((prev) => ({ ...prev, address: e.target.value }));
                    markDirty();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={draftSiteInfo.contactNumber}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraftSiteInfo((prev) => ({
                      ...prev,
                      contactNumber: val,
                      whatsappNumber: val,
                    }));
                    markDirty();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Shop Timing
                </label>
                <input
                  type="text"
                  value={draftSiteInfo.timing}
                  onChange={(e) => {
                    setDraftSiteInfo((prev) => ({ ...prev, timing: e.target.value }));
                    markDirty();
                  }}
                  placeholder="10 AM to 8 PM"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Hero Banner */}
        {activeTab === 'hero' && (
          <div className="bg-white rounded-xl border border-[#E4D9C8] p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#360810]">
                Home Hero Banner
              </h2>
              <p className="text-sm text-[#735A5E] mt-1">
                Update the main photograph, heading, and sub heading shown at the top of the home page.
              </p>
            </div>

            <DualImageField
              label="Hero Photo"
              value={draftHero.image}
              onChange={(url) => {
                setDraftHero((prev) => ({ ...prev, image: url }));
                markDirty();
              }}
              previewAspect="aspect-[16/9]"
            />

            <div className="space-y-4 pt-4 border-t border-[#F2ECE2]">
              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Hero Heading
                </label>
                <input
                  type="text"
                  value={draftHero.heading}
                  onChange={(e) => {
                    setDraftHero((prev) => ({ ...prev, heading: e.target.value }));
                    markDirty();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#360810] mb-1.5">
                  Hero Sub Heading
                </label>
                <textarea
                  rows={2}
                  value={draftHero.subheading}
                  onChange={(e) => {
                    setDraftHero((prev) => ({ ...prev, subheading: e.target.value }));
                    markDirty();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Gallery */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E4D9C8] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#360810]">
                  Gallery Photos &amp; Videos
                </h2>
                <p className="text-sm text-[#735A5E]">
                  Edit each photo below, add new photos, add YouTube videos, or delete items.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setNewMode('image');
                    setNewSrc('');
                    setNewFormError('');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-medium hover:bg-[#5E1221] transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#E8CF8A]" />
                  <span>Add Photo</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickAddYouTubeVideo}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#C89B3C] text-[#360810] text-sm font-medium hover:bg-[#F2ECE2] transition-colors"
                >
                  <Video className="w-4 h-4 text-[#A67E2A]" />
                  <span>Add YouTube Video</span>
                </button>
              </div>
            </div>

            {/* Add New Gallery Photo / Video Form */}
            {newMode !== 'none' && (
              <div className="bg-[#FDFBF7] rounded-xl border-2 border-[#C89B3C]/60 p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-serif text-2xl font-semibold text-[#360810] flex items-center gap-2">
                    {newMode === 'video' ? (
                      <>
                        <Video className="w-5 h-5 text-[#A67E2A]" />
                        <span>Add Gallery Video (YouTube)</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 text-[#A67E2A]" />
                        <span>Add New Gallery Photo</span>
                      </>
                    )}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setNewMode('none');
                      setNewFormError('');
                    }}
                    className="text-xs font-medium text-[#735A5E] hover:text-[#360810]"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#360810] mb-1">
                      Item Name
                    </label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder={
                        newMode === 'video'
                          ? 'e.g. Bridal Gold Collection Showcase'
                          : 'e.g. Antique Gold Necklace Set'
                      }
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-white text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#360810] mb-1">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as GalleryCategory)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-white text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#360810] mb-1">
                    Short Description (optional)
                  </label>
                  <input
                    type="text"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Brief description shown when opened"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-white text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                  />
                </div>

                {newMode === 'image' ? (
                  <DualImageField
                    label="Photo"
                    value={newSrc}
                    onChange={setNewSrc}
                  />
                ) : (
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-[#360810]">
                      YouTube Video Link
                    </label>
                    <input
                      type="url"
                      value={newSrc}
                      onChange={(e) => setNewSrc(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-white text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                    />
                    {getYouTubeThumbnailUrl(newSrc) && (
                      <div className="w-48 aspect-video rounded-lg overflow-hidden border border-[#E4D9C8]">
                        <SmartImage
                          src={getYouTubeThumbnailUrl(newSrc) || ''}
                          alt="YouTube preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                {newFormError && (
                  <p className="text-xs text-red-700 font-medium">{newFormError}</p>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddGalleryItem}
                    className="px-5 py-2.5 rounded-md bg-[#C89B3C] text-[#28060C] text-sm font-semibold hover:bg-[#D9B65E] transition-colors"
                  >
                    Add to Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMode('none')}
                    className="px-4 py-2.5 rounded-md border border-[#E4D9C8] text-sm text-[#533C40] hover:bg-[#F2ECE2] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Existing Gallery Items One by One */}
            <div className="space-y-5">
              {draftGallery.map((item, idx) => {
                const isVideo = item.mediaType === 'video';
                const videoThumb = isVideo ? getYouTubeThumbnailUrl(item.src) : null;
                const hasInvalidVideoUrl =
                  isVideo && item.src.trim().length > 0 && !extractYouTubeId(item.src);

                return (
                <div
                  key={item.id}
                  ref={(el) => {
                    galleryItemRefs.current[item.id] = el;
                  }}
                  className={`bg-white rounded-xl border p-5 sm:p-6 shadow-sm space-y-5 ${
                    isVideo ? 'border-[#C89B3C]/70' : 'border-[#E4D9C8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#F2ECE2] pb-3">
                    <span className="text-xs font-semibold text-[#A67E2A] tabular-nums flex items-center gap-1.5">
                      {isVideo && <Video className="w-3.5 h-3.5" />}
                      <span>
                        Gallery Item #{idx + 1} · {isVideo ? 'YouTube Video' : 'Photo'}
                      </span>
                    </span>

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryItem(item.id)}
                          className="px-3 py-1.5 rounded bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded border border-[#E4D9C8] text-xs text-[#533C40] hover:bg-[#F2ECE2]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#360810] mb-1">
                        {isVideo ? 'Title' : 'Name'}
                      </label>
                      <input
                        ref={(el) => {
                          galleryTitleRefs.current[item.id] = el;
                        }}
                        type="text"
                        value={item.title}
                        onChange={(e) => updateGalleryItem(item.id, { title: e.target.value })}
                        placeholder={isVideo ? 'e.g. Bridal Gold Collection Video' : 'Item name'}
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#360810] mb-1">
                        Category
                      </label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          updateGalleryItem(item.id, {
                            category: e.target.value as GalleryCategory,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isVideo ? (
                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      <div className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden border border-[#E4D9C8] bg-[#28060C] shrink-0">
                        <SmartImage
                          src={videoThumb || ''}
                          alt={item.title || 'YouTube video preview'}
                          fallbackLabel="Video"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 w-full space-y-1.5">
                        <label className="block text-xs font-semibold text-[#360810]">
                          YouTube Link
                        </label>
                        <input
                          type="text"
                          value={item.src}
                          onChange={(e) => updateGalleryItem(item.id, { src: e.target.value })}
                          placeholder="https://www.youtube.com/shorts/... or https://www.youtube.com/watch?v=..."
                          className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                        />
                        {videoThumb ? (
                          <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Valid YouTube link. Click Save to publish.</span>
                          </p>
                        ) : hasInvalidVideoUrl ? (
                          <p className="text-xs text-red-700 font-medium">
                            Please enter a valid YouTube or YouTube Shorts link.
                          </p>
                        ) : (
                          <p className="text-xs text-[#735A5E]">
                            Supports YouTube videos, youtu.be links, and youtube.com/shorts links.
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <DualImageField
                      label="Photo"
                      value={item.src}
                      onChange={(url) => updateGalleryItem(item.id, { src: url })}
                    />
                  )}
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: Services */}
        {activeTab === 'services' && (
          <div className="space-y-5">
            {draftServices.map((svc, idx) => (
              <div
                key={svc.id}
                className="bg-white rounded-xl border border-[#E4D9C8] p-5 sm:p-6 shadow-sm space-y-5"
              >
                <p className="text-xs font-semibold text-[#A67E2A] tabular-nums border-b border-[#F2ECE2] pb-2.5">
                  Service #{idx + 1}
                </p>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#360810] mb-1">
                      Service Name
                    </label>
                    <input
                      type="text"
                      value={svc.name}
                      onChange={(e) => updateService(svc.id, { name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#360810] mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={svc.description}
                      onChange={(e) => updateService(svc.id, { description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#E4D9C8] bg-[#FDFBF7] text-sm text-[#2E1A1E] focus:outline-none focus:ring-2 focus:ring-[#C89B3C]"
                    />
                  </div>
                </div>

                <DualImageField
                  label="Service Photo"
                  value={svc.image}
                  onChange={(url) => updateService(svc.id, { image: url })}
                />
              </div>
            ))}
          </div>
        )}

        {/* Bottom Clear Save Bar */}
        <div className="bg-white rounded-xl border border-[#E4D9C8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            {saveMessage ? (
              <p className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>{saveMessage}</span>
              </p>
            ) : hasUnsavedChanges ? (
              <p className="text-sm text-[#533C40]">
                You have unsaved changes. Click <strong>Save</strong> to update the live website.
              </p>
            ) : (
              <p className="text-sm text-[#735A5E]">
                All changes shown here are synced with the website.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-md bg-[#4A0D18] text-[#FBF8F3] text-sm font-semibold hover:bg-[#5E1221] disabled:opacity-60 transition-colors min-h-[48px] shrink-0"
          >
            <Save className="w-4 h-4 text-[#E8CF8A]" />
            <span>{saving ? 'Saving to Cloud...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
