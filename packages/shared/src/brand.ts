/**
 * Default product branding. This file has no imports so build tooling (vite.config.ts) can load it
 * directly. Override at deploy time — never hard-code a product name elsewhere:
 *   API:  APP_NAME, EMAIL_FROM                          (runtime environment)
 *   Web:  VITE_APP_NAME, VITE_APP_SHORT_NAME, VITE_APP_MONOGRAM, VITE_APP_TAGLINE,
 *         VITE_APP_DESCRIPTION, VITE_APP_THEME_COLOR, VITE_APP_LOGO_URL   (build time)
 * See docs/BRANDING.md.
 */
export const DEFAULT_BRAND = {
  /** Full product name shown in the header, page titles and emails. */
  name: 'Settlement Support',
  /** Short name for tight spaces (mobile drawer, PWA). */
  shortName: 'Settlement',
  /** One or two characters shown in the round logo when no logo image is configured. */
  monogram: 'S',
  tagline: 'Your settlement journey starts here.',
  description:
    'Plan, track and manage your settlement in Sri Lanka as an international student — personalised tasks, verified services and support.',
  /** Browser UI colour (meta theme-color); matches the header colour in apps/web/src/index.css. */
  themeColor: '#123c63',
} as const;

export type Brand = { -readonly [K in keyof typeof DEFAULT_BRAND]: string };
