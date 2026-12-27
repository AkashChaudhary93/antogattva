export type AppRoute = '/' | '/donate' | '/shop' | '/admin';

export type ObjectiveIconName =
  | 'HeartPulse'
  | 'BookOpen'
  | 'Scale'
  | 'Leaf'
  | 'Landmark'
  | 'ShieldCheck'
  | 'Trophy'
  | 'Briefcase'
  | 'Sprout'
  | 'Flower2'
  | 'HandHeart';

export interface ObjectiveItem {
  id: string;
  number: number;
  title: string;
  description: string;
  impactHighlight: string;
  iconName: ObjectiveIconName;
  accentColor: string;
  row: 'top' | 'bottom';
}

export interface StoryMilestone {
  year: string;
  subtitle: string;
  heading: string;
  body: string;
  quote: string;
  attribution: string;
}

export type LeadershipCategory = 'Founders' | 'Trustees' | 'Mentors' | 'Team';

export interface LeaderProfile {
  id: string;
  name: string;
  role: string;
  category: LeadershipCategory;
  bio: string;
  location: string;
  image: string;
}

export interface GovernanceItem {
  id: string;
  title: string;
  summary: string;
  modalSubtitle: string;
  badge: string;
  details: string[];
  keyFacts: { label: string; value: string }[];
}

export type ProductCategory =
  | 'All'
  | 'Handicrafts & Heritage'
  | 'Ayurveda & Wellness'
  | 'Organic & Agro-Products'
  | 'Textiles & Apparel';

export interface ArtisanProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  unit: string;
  makerNote: string;
  description: string;
  image: string;
  inStock: boolean;
}

export interface CartItem {
  product: ArtisanProduct;
  quantity: number;
}
