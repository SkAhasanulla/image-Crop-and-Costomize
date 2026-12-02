import { PresetOption, ThumbnailSettings } from '../types';

export const ASPECT_RATIO_PRESETS: PresetOption[] = [
  {
    id: '16:9',
    label: '16 : 9',
    ratioWidth: 16,
    ratioHeight: 9,
    description: 'Blogger Post Header / Featured Image (Contempo, Notable & Emporio)',
    category: 'blogger',
    badge: 'Blogger Post',
  },
  {
    id: '1.91:1',
    label: '1.91 : 1',
    ratioWidth: 1.91,
    ratioHeight: 1,
    description: 'Google Discover & Open Graph Social Share (1200×630 px)',
    category: 'blogger',
    badge: 'Discover / SEO',
  },
  {
    id: '1:1',
    label: '1 : 1',
    ratioWidth: 1,
    ratioHeight: 1,
    description: 'Blogger Square Post Grid, Archive Card & Author Avatar (600×600 px)',
    category: 'blogger',
    badge: 'Blogger Grid',
  },
  {
    id: '7:4',
    label: '7 : 4',
    ratioWidth: 7,
    ratioHeight: 4,
    description: 'Blogger Popular Posts Gadget & Sidebar Carousel (700×400 px)',
    category: 'blogger',
    badge: 'Blogger Widget',
  },
  {
    id: '1:1.734',
    label: '1 : 1.734',
    ratioWidth: 1,
    ratioHeight: 1.734,
    description: 'Standard website screenshot card (Portfolio & Directory blogs)',
    category: 'standard',
    badge: 'Web Screenshot',
  },
  {
    id: 'custom',
    label: 'Custom',
    ratioWidth: 4,
    ratioHeight: 5,
    description: 'Custom width:height ratio for bespoke Blogger theme templates',
    category: 'custom',
    badge: 'Custom',
  },
];

export const OUTPUT_WIDTH_PRESETS = [600, 800, 1000, 1200, 1600];

export const TARGET_SIZE_PRESETS_KB = [50, 100, 150, 200, 300, 500];

export interface TargetSizeGuide {
  kb: number;
  label: string;
  tag: string;
  description: string;
}

export const TARGET_SIZE_GUIDES: TargetSizeGuide[] = [
  { kb: 50, label: '50 KB', tag: 'Ultra-Light', description: 'Blazing fast mobile load & high PageSpeed scores' },
  { kb: 100, label: '100 KB', tag: 'Fast Web', description: 'Great for blog cards, directory listings & avatars' },
  { kb: 150, label: '150 KB', tag: 'Standard', description: 'Ideal balance of text sharpness & low file weight' },
  { kb: 200, label: '200 KB', tag: 'Recommended', description: 'Default for website screenshot cards & previews' },
  { kb: 300, label: '300 KB', tag: 'Sharp UI', description: 'Crisp rendering for dense fonts, code & fine graphics' },
  { kb: 500, label: '500 KB', tag: 'Retina / Hero', description: 'High-DPI 2× displays and widescreen hero thumbnails' },
];

export const DEFAULT_SETTINGS: ThumbnailSettings = {
  aspectRatio: '1:1.734',
  customRatio: { width: 4, height: 5 },
  outputWidth: 800,
  isRetina: false,
  cropMode: 'auto',
  cropPosition: { x: 0.5, y: 0.25 }, // Website screenshots often look best focused around the top header/hero section
  cropZoom: 1,
  sharpen: 'auto',
  qualityMode: 'auto',
  quality: 80,
  targetSizeEnabled: false,
  targetSizeBytes: 200 * 1024, // 200 KB
  removeMetadata: true,
};

export const MAX_BATCH_IMAGES = 5;
export const MAX_IMAGE_FILE_SIZE_MB = 25;
