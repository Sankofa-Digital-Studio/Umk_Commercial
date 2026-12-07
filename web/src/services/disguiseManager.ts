/**
 * Chameleon Disguise Architecture - Disguise Manager
 * Active facades (v2.6.2 refocused):
 * 1. PowerCalc SA (Default — Municipal Prepaid Electricity Calculator)
 * 2. Well of Christ · Kingsmen Player (Kingdom Audio & Worship Camouflage)
 * 4. App Launcher (Minimalist Home Shell — SA survivor/attacker UX redesign pending)
 *
 * Note: DAILY_DEVOTIONAL (?face=3) is deferred and safely resolves to MUNICIPAL_PREPAID.
 */

export type DisguiseType = 'MUNICIPAL_PREPAID' | 'MUSIC_PLAYER' | 'DAILY_DEVOTIONAL' | 'ANDROID_LAUNCHER';

export interface DisguiseMetadata {
  id: DisguiseType;
  name: string;
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  themeColor: string;
}

export const PUBLIC_FACING_DOMAIN = 'ishekomberera.vercel.app';
export const DISGUISE_STORAGE_KEY = 'pcalc_display_profile';
export const LEGACY_DISGUISE_STORAGE_KEY = 'umkhuseli_active_disguise';
export const DISGUISE_EVENT_NAME = 'pcalc_display_profile_change';
export const DISGUISE_SEQUENCE_MAP: Readonly<Record<string, DisguiseType>> = {
  '8421': 'MUNICIPAL_PREPAID',
  '8422': 'MUSIC_PLAYER',
  '8424': 'ANDROID_LAUNCHER',
};

const FACE_QUERY_MAP: Readonly<Record<string, DisguiseType>> = {
  '1': 'MUNICIPAL_PREPAID',
  '2': 'MUSIC_PLAYER',
  '4': 'ANDROID_LAUNCHER',
};

export const DISGUISE_CATALOG: Record<DisguiseType, DisguiseMetadata> = {
  MUNICIPAL_PREPAID: {
    id: 'MUNICIPAL_PREPAID',
    name: 'PowerCalc SA',
    title: 'Prepaid Electricity Portal',
    subtitle: 'Municipal Utility Token Management & Tariff Calculator',
    icon: 'Zap',
    description: 'South African municipal prepaid electricity calculator & token manager.',
    themeColor: '#0F172A',
  },
  MUSIC_PLAYER: {
    id: 'MUSIC_PLAYER',
    name: 'Well of Christ · Kingsmen Player',
    title: 'Kingsmen Kingdom Audio Player',
    subtitle: 'Kingdom Worship, Choir Hymns & Offline Sermons',
    icon: 'Music',
    description: 'Well of Christ Kingsmen audio player with offline worship queue and fellowship playlists.',
    themeColor: '#020617',
  },
  DAILY_DEVOTIONAL: {
    id: 'DAILY_DEVOTIONAL',
    name: 'Daily Verse SA (Deferred)',
    title: 'Daily Scripture & Devotional',
    subtitle: 'Deferred in favor of Well of Christ Kingsmen Player',
    icon: 'BookOpen',
    description: 'Deferred face — automatically resolves to PowerCalc SA.',
    themeColor: '#1E1B4B',
  },
  ANDROID_LAUNCHER: {
    id: 'ANDROID_LAUNCHER',
    name: 'App Launcher',
    title: 'Minimalist Mobile Home',
    subtitle: 'Mobile Home Shell with Dialer & Quick Apps (SA Redesign Staged)',
    icon: 'LayoutGrid',
    description: 'Minimalist app launcher disguise featuring native dialpad, weather widget, and search.',
    themeColor: '#18181B',
  },
};

const ACTIVE_DISGUISES: ReadonlySet<DisguiseType> = new Set([
  'MUNICIPAL_PREPAID',
  'MUSIC_PLAYER',
  'ANDROID_LAUNCHER',
]);

/**
 * Retrieves the currently active disguise facade from storage or returns default.
 */
export function getActiveDisguise(): DisguiseType {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const urlDisguise = getDisguiseFromUrl(window.location.href);
      if (urlDisguise) {
        window.localStorage.setItem(DISGUISE_STORAGE_KEY, urlDisguise);
        return urlDisguise;
      }
      const stored = window.localStorage.getItem(DISGUISE_STORAGE_KEY);
      if (stored && ACTIVE_DISGUISES.has(stored as DisguiseType)) {
        return stored as DisguiseType;
      }
      const legacy = window.localStorage.getItem(LEGACY_DISGUISE_STORAGE_KEY);
      if (legacy) {
        window.localStorage.removeItem(LEGACY_DISGUISE_STORAGE_KEY);
        if (ACTIVE_DISGUISES.has(legacy as DisguiseType)) {
          window.localStorage.setItem(DISGUISE_STORAGE_KEY, legacy);
          return legacy as DisguiseType;
        }
      }
    } catch {
      // Ignore private browsing / sandbox restrictions
    }
  }
  return 'MUNICIPAL_PREPAID';
}

/** Resolves a covert four-digit face sequence without opening Safe Haven. */
export function getDisguiseFromSequence(sequence: string): DisguiseType | null {
  return DISGUISE_SEQUENCE_MAP[sequence.replace(/\D/g, '').slice(-4)] || null;
}

/** Resolves ?face=1,2,4 or ?face=<active-disguise-id> on the public origin; deferred faces fall back to PowerCalc SA. */
export function getDisguiseFromUrl(url: string): DisguiseType | null {
  try {
    const value = new URL(url).searchParams.get('face');
    if (!value) return null;
    const normalized = value.trim().toUpperCase();
    if (FACE_QUERY_MAP[normalized]) return FACE_QUERY_MAP[normalized];
    if (ACTIVE_DISGUISES.has(normalized as DisguiseType)) return normalized as DisguiseType;
    if (normalized === '3' || normalized === 'DAILY_DEVOTIONAL') return 'MUNICIPAL_PREPAID';
  } catch {
    // Invalid or unavailable URL.
  }
  return null;
}

/** Creates a stable same-origin URL for a selected public-facing facade. */
export function getDisguiseUrl(disguise: DisguiseType): string {
  const safeDisguise = ACTIVE_DISGUISES.has(disguise) ? disguise : 'MUNICIPAL_PREPAID';
  const faceNumber = Object.entries(FACE_QUERY_MAP).find(([, id]) => id === safeDisguise)?.[0] || '1';
  const origin = typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : `https://${PUBLIC_FACING_DOMAIN}`;
  return `${origin}/?face=${faceNumber}`;
}

/**
 * Persists and activates a new disguise facade, returning its metadata.
 */
export function setActiveDisguise(disguise: DisguiseType): DisguiseMetadata {
  const safeDisguise = ACTIVE_DISGUISES.has(disguise) ? disguise : 'MUNICIPAL_PREPAID';
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(DISGUISE_STORAGE_KEY, safeDisguise);
      window.dispatchEvent(
        new CustomEvent(DISGUISE_EVENT_NAME, { detail: safeDisguise })
      );
    } catch {
      // Ignore storage errors
    }
  }
  return getDisguiseMetadata(safeDisguise);
}

/**
 * Returns metadata for the given disguise or the currently active disguise.
 */
export function getDisguiseMetadata(disguise?: DisguiseType): DisguiseMetadata {
  const target = disguise || getActiveDisguise();
  if (!ACTIVE_DISGUISES.has(target)) return DISGUISE_CATALOG.MUNICIPAL_PREPAID;
  return DISGUISE_CATALOG[target] || DISGUISE_CATALOG.MUNICIPAL_PREPAID;
}

/**
 * Returns all active supported disguise configurations (3 faces: PowerCalc SA, Well of Christ Kingsmen Player, App Launcher).
 */
export function getAllDisguises(): DisguiseMetadata[] {
  return [
    DISGUISE_CATALOG.MUNICIPAL_PREPAID,
    DISGUISE_CATALOG.MUSIC_PLAYER,
    DISGUISE_CATALOG.ANDROID_LAUNCHER,
  ];
}

/**
 * Resets the disguise back to the default municipal prepaid calculator facade.
 */
export function resetDisguise(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(DISGUISE_STORAGE_KEY);
      window.dispatchEvent(
        new CustomEvent(DISGUISE_EVENT_NAME, { detail: 'MUNICIPAL_PREPAID' })
      );
    } catch {
      // Ignore
    }
  }
}
