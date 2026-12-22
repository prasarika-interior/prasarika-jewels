export type GalleryCategory = 'Gold' | 'Silver' | 'Bridal' | 'Daily Wear';
export type GalleryFilter = 'All' | GalleryCategory;
export type MediaType = 'image' | 'video';

export interface SiteInfo {
  shopName: string;
  tagline: string;
  address: string;
  contactNumber: string;
  whatsappNumber: string;
  timing: string;
}

export interface HeroData {
  heading: string;
  subheading: string;
  image: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  mediaType: MediaType;
  src: string;
  description?: string;
  sortOrder: number;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export const IMAGES = {
  logo: '/assets/aistudio/image_9da38bb8.png',
  hero: '/src/assets/images/hero_gold_jewellery_1797961917614.jpg',
  goldBangles: '/src/assets/images/gold_bangles_collection_1797961916416.jpg',
  goldNecklace: '/src/assets/images/gold_temple_necklace_1797961919191.jpg',
  silverPayal: '/src/assets/images/silver_payal_anklets_1797961919338.jpg',
  silverToeRings: '/src/assets/images/silver_toe_rings_detail.jpg',
  bridalKundan: '/src/assets/images/bridal_kundan_set_1797961920435.jpg',
  bridalJhumka: '/src/assets/images/bridal_jhumka_detail.jpg',
  dailyChain: '/src/assets/images/daily_wear_gold_1797961920496.jpg',
  dailyBangle: '/src/assets/images/daily_bangle_detail.jpg',
} as const;

export const SITE_INFO: SiteInfo = {
  shopName: 'Prasarika Jewels',
  tagline: 'Pure Gold, Silver & Bridal Jewellery',
  address: 'Barmasia, Dhanbad',
  contactNumber: '7209308551',
  whatsappNumber: '7209308551',
  timing: '10 AM to 8 PM',
};

export const HERO_DATA: HeroData = {
  heading: 'Trusted Jewellery for Every Occasion',
  subheading: 'Pure Gold, Silver and Bridal Collection in Barmasia, Dhanbad',
  image: IMAGES.hero,
};

export const CATEGORIES: GalleryCategory[] = ['Gold', 'Silver', 'Bridal', 'Daily Wear'];

export const CATEGORY_CARDS: {
  category: GalleryCategory;
  label: string;
  subtitle: string;
  image: string;
}[] = [
  {
    category: 'Gold',
    label: 'Gold Jewellery',
    subtitle: 'Traditional bangles, chains & necklaces',
    image: IMAGES.goldBangles,
  },
  {
    category: 'Silver',
    label: 'Silver Jewellery',
    subtitle: 'Pure payals, anklets & toe rings',
    image: IMAGES.silverPayal,
  },
  {
    category: 'Bridal',
    label: 'Bridal Collection',
    subtitle: 'Grand wedding haar & kundan sets',
    image: IMAGES.bridalKundan,
  },
  {
    category: 'Daily Wear',
    label: 'Daily Wear',
    subtitle: 'Lightweight chains, studs & bangles',
    image: IMAGES.dailyChain,
  },
];

export const WHY_CHOOSE_US: WhyChooseItem[] = [
  {
    id: 'pure-jewellery',
    title: 'Pure Jewellery',
    description: 'Every gold and silver ornament is crafted for genuine purity and lasting brilliance.',
  },
  {
    id: 'trusted-family-shop',
    title: 'Trusted Family Shop',
    description: 'Personal guidance and honest relationships built with families across Barmasia, Dhanbad.',
  },
  {
    id: 'old-gold-exchange',
    title: 'Old Gold Exchange',
    description: 'Transparent weight testing and fair market value when upgrading your old gold ornaments.',
  },
  {
    id: 'fair-price',
    title: 'Fair Price',
    description: 'Clear, straightforward billing with competitive making charges and no hidden fees.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'gold-jewellery',
    name: 'Gold Jewellery',
    description:
      'Timeless necklaces, bangles, rings, chains, and jhumkas crafted in pure gold for weddings, festivals, and cherished family gifts.',
    image: IMAGES.goldNecklace,
    sortOrder: 0,
  },
  {
    id: 'silver-jewellery',
    name: 'Silver Jewellery',
    description:
      'Finely finished pure silver ornaments, bracelets, pooja articles, and gifts curated for everyday grace and auspicious occasions.',
    image: IMAGES.silverToeRings,
    sortOrder: 1,
  },
  {
    id: 'bridal-sets',
    name: 'Bridal Sets',
    description:
      'Complete wedding jewellery suites including choker necklaces, long haars, matching jhumkas, chandbalis, and maang tikkas.',
    image: IMAGES.bridalKundan,
    sortOrder: 2,
  },
  {
    id: 'silver-payal-anklets',
    name: 'Silver Payal and Anklets',
    description:
      'Traditional bridal ghungroo payals, sleek daily-wear anklets, and intricately patterned silver bichhiya crafted for comfort and durability.',
    image: IMAGES.silverPayal,
    sortOrder: 3,
  },
  {
    id: 'old-gold-exchange',
    name: 'Old Gold Exchange',
    description:
      'Bring your old gold ornaments for honest weight verification right in front of you and receive fair value toward new designs.',
    image: IMAGES.goldBangles,
    sortOrder: 4,
  },
  {
    id: 'jewellery-repair',
    name: 'Jewellery Repair',
    description:
      'Careful restoration, polishing, soldering, clasp replacement, and resizing to keep your treasured family pieces shining like new.',
    image: IMAGES.dailyBangle,
    sortOrder: 5,
  },
  {
    id: 'custom-design-order',
    name: 'Custom Design Order',
    description:
      'Share a favourite sketch or family heirloom idea and our karigars will craft a bespoke piece tailored to your weight and style.',
    image: IMAGES.bridalJhumka,
    sortOrder: 6,
  },
];

// Exactly 8 gallery photos at start — 2 photos in each category
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gold-1',
    title: 'Carved Gold Bangles & Jhumkas',
    category: 'Gold',
    mediaType: 'image',
    src: IMAGES.goldBangles,
    description: 'Traditional hand-carved gold bangles paired with ornate pearl-drop jhumkas.',
    sortOrder: 0,
  },
  {
    id: 'gold-2',
    title: 'Heritage Gold Filigree Choker',
    category: 'Gold',
    mediaType: 'image',
    src: IMAGES.goldNecklace,
    description: 'Intricate floral filigree choker necklace accented with classic gemstone drops.',
    sortOrder: 1,
  },
  {
    id: 'silver-1',
    title: 'Traditional Silver Payal Anklets',
    category: 'Silver',
    mediaType: 'image',
    src: IMAGES.silverPayal,
    description: 'Pure silver bridal payals finished with delicate handcrafted ghungroo bells.',
    sortOrder: 2,
  },
  {
    id: 'silver-2',
    title: 'Silver Filigree Toe Rings & Chain',
    category: 'Silver',
    mediaType: 'image',
    src: IMAGES.silverToeRings,
    description: 'Detailed adjustable silver bichhiya matched with traditional woven ankle links.',
    sortOrder: 3,
  },
  {
    id: 'bridal-1',
    title: 'Royal Kundan Bridal Haar Set',
    category: 'Bridal',
    mediaType: 'image',
    src: IMAGES.bridalKundan,
    description: 'Grand bridal necklace, chandbali earrings, and maang tikka with deep maroon accents.',
    sortOrder: 4,
  },
  {
    id: 'bridal-2',
    title: 'Bridal Pearl-Drop Jhumka Suite',
    category: 'Bridal',
    mediaType: 'image',
    src: IMAGES.bridalJhumka,
    description: 'Statement wedding jhumka earrings coordinated with an ornate gold choker.',
    sortOrder: 5,
  },
  {
    id: 'daily-1',
    title: 'Delicate Gold Pendant Chain & Studs',
    category: 'Daily Wear',
    mediaType: 'image',
    src: IMAGES.dailyChain,
    description: 'Lightweight everyday gold teardrop pendant chain with classic rounded studs.',
    sortOrder: 6,
  },
  {
    id: 'daily-2',
    title: 'Classic Slim Daily Gold Bangle',
    category: 'Daily Wear',
    mediaType: 'image',
    src: IMAGES.dailyBangle,
    description: 'Smooth polished slim gold bangle designed for comfortable everyday elegance.',
    sortOrder: 7,
  },
];

export const ADMIN_PASSCODE = '1234';
