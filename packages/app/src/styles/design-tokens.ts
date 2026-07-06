/**
 * Hockey-themed dark design tokens.
 * Dark background with ice-blue accents and white text.
 */
export const designTokens = {
  // Background colors
  colorBackground: '#0d1117',
  colorBackgroundCard: '#161b22',
  colorBackgroundNav: '#0d1117',
  colorBackgroundHover: '#21262d',
  colorBackgroundActive: '#1c2533',

  // Accent colors (ice-blue)
  colorAccentPrimary: '#4fc3f7',
  colorAccentSecondary: '#81d4fa',
  colorAccentMuted: '#29b6f6',

  // Text colors
  colorTextPrimary: '#f0f6fc',
  colorTextSecondary: '#8b949e',
  colorTextAccent: '#4fc3f7',

  // Status colors
  colorSuccess: '#3fb950',
  colorWarning: '#d29922',
  colorDanger: '#f85149',

  // Hockey-specific
  colorHomeTeam: '#4fc3f7',
  colorAwayTeam: '#f78166',
  colorIce: '#e3f2fd',
  colorPuck: '#1a1a2e',

  // Borders
  colorBorder: '#30363d',
  colorBorderAccent: '#4fc3f7',

  // Spacing
  spacingXs: '4px',
  spacingSm: '8px',
  spacingMd: '16px',
  spacingLg: '24px',
  spacingXl: '32px',

  // Typography
  fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  fontSizeSm: '12px',
  fontSizeMd: '14px',
  fontSizeLg: '18px',
  fontSizeXl: '24px',
  fontSizeHeading: '32px',

  // Border radius
  borderRadius: '6px',
  borderRadiusLg: '12px',
} as const;

/** Apply design tokens as CSS custom properties on the document root */
export function applyDesignTokens(): void {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(designTokens)) {
    const cssVar = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    root.style.setProperty(cssVar, value);
  }
}
