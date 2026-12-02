import {
  AspectRatioPreset,
  OutputFormat,
  PresetOption,
  ResolutionPreset,
  ThumbnailSettings,
} from '../types';

export interface OutputFormatOption {
  id: OutputFormat;
  label: string;
  extension: string;
  mimeType: string;
  description: string;
  supportsQuality: boolean;
  supportsAlpha: boolean;
}

export const OUTPUT_FORMAT_OPTIONS: OutputFormatOption[] = [
  {
    id: 'webp',
    label: 'WebP',
    extension: '.webp',
    mimeType: 'image/webp',
    description: 'Best size + alpha',
    supportsQuality: true,
    supportsAlpha: true,
  },
  {
    id: 'jpeg',
    label: 'JPEG',
    extension: '.jpg',
    mimeType: 'image/jpeg',
    description: 'Universal photos',
    supportsQuality: true,
    supportsAlpha: false,
  },
  {
    id: 'png',
    label: 'PNG',
    extension: '.png',
    mimeType: 'image/png',
    description: 'Lossless + alpha',
    supportsQuality: false,
    supportsAlpha: true,
  },
];

export function getFormatOption(format: OutputFormat = 'webp'): OutputFormatOption {
  return (
    OUTPUT_FORMAT_OPTIONS.find((opt) => opt.id === format) || OUTPUT_FORMAT_OPTIONS[0]
  );
}

export function getFormatExtension(format: OutputFormat = 'webp'): string {
  return getFormatOption(format).extension;
}

export function getFormatMimeType(format: OutputFormat = 'webp'): string {
  return getFormatOption(format).mimeType;
}

export function getFormatLabel(format: OutputFormat = 'webp'): string {
  return getFormatOption(format).label;
}

export const ASPECT_RATIO_PRESETS: PresetOption[] = [
  {
    id: '47/80',
    label: '47 / 80',
    ratioWidth: 47,
    ratioHeight: 80,
    description: 'Tall vertical portrait card (940×1600, 1410×2400)',
    category: 'standard',
    badge: '1:1.702',
  },
  {
    id: '3/4',
    label: '3 / 4',
    ratioWidth: 3,
    ratioHeight: 4,
    description: 'Classic vertical thumbnail & card (600×800, 900×1200)',
    category: 'standard',
    badge: 'Portrait',
  },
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

/**
 * Exact ratio-matched pixel resolution presets ordered strictly from smallest to largest.
 */
export const ASPECT_RATIO_RESOLUTION_PRESETS: Record<
  Exclude<AspectRatioPreset, 'custom'>,
  ResolutionPreset[]
> = {
  '47/80': [
    { width: 235, height: 400 },
    { width: 376, height: 640 },
    { width: 470, height: 800 },
    { width: 564, height: 960 },
    { width: 705, height: 1200 },
    { width: 940, height: 1600 },
    { width: 1175, height: 2000 },
    { width: 1410, height: 2400 },
  ],
  '3/4': [
    { width: 300, height: 400 },
    { width: 450, height: 600 },
    { width: 600, height: 800 },
    { width: 750, height: 1000 },
    { width: 900, height: 1200 },
    { width: 1200, height: 1600 },
    { width: 1500, height: 2000 },
  ],
  '16:9': [
    { width: 640, height: 360 },
    { width: 800, height: 450 },
    { width: 960, height: 540 },
    { width: 1200, height: 675 },
    { width: 1280, height: 720 },
    { width: 1600, height: 900 },
    { width: 1920, height: 1080 },
  ],
  '1.91:1': [
    { width: 600, height: 315 },
    { width: 800, height: 420 },
    { width: 1000, height: 525 },
    { width: 1200, height: 630 },
    { width: 1600, height: 840 },
  ],
  '1:1': [
    { width: 400, height: 400 },
    { width: 600, height: 600 },
    { width: 800, height: 800 },
    { width: 1000, height: 1000 },
    { width: 1200, height: 1200 },
    { width: 1600, height: 1600 },
  ],
  '7:4': [
    { width: 560, height: 320 },
    { width: 700, height: 400 },
    { width: 840, height: 480 },
    { width: 1120, height: 640 },
    { width: 1400, height: 800 },
  ],
  '1:1.734': [
    { width: 400, height: 694 },
    { width: 600, height: 1040 },
    { width: 800, height: 1387 },
    { width: 1000, height: 1734 },
    { width: 1200, height: 2081 },
  ],
};

export const DEFAULT_WIDTH_BY_RATIO: Record<AspectRatioPreset, number> = {
  '47/80': 940,
  '3/4': 900,
  '16:9': 1200,
  '1.91:1': 1200,
  '1:1': 800,
  '7:4': 700,
  '1:1.734': 800,
  custom: 800,
};

export const OUTPUT_WIDTH_PRESETS = [400, 600, 800, 1000, 1200, 1600];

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
  aspectRatio: '47/80',
  customRatio: { width: 4, height: 5 },
  outputWidth: 940,
  outputFormat: 'webp',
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
