export const wompiTokens = {
  colors: {
    // Wompi brand purple mapped to Material Design 3 primary
    purple: '#5B2E8C',
    'purple-light': '#873EFF',
    bg: '#F8F7FF',
    text: '#1A1A1A',

    // Material Design 3 system color roles
    primary: '#5B2E8C',
    onPrimary: '#FFFFFF',
    primaryContainer: '#EADDFF',
    onPrimaryContainer: '#441876',
    surface: '#FBFAFF',
    onSurface: '#1C1B1F',
    surfaceContainerLow: '#FFFFFF',
    surfaceContainer: '#F3F2F6',
    surfaceContainerHigh: '#E7E0EC',
    surfaceContainerHighest: '#D8D4DD',
    outline: '#79747E',
    outlineVariant: '#CAC4D0',
    scrim: 'rgba(0, 0, 0, 0.32)',
  },
  radius: {
    lg: '12px',
    xl: '16px',
    full: '9999px',
    dialog: '28px',
  },
  shadow: {
    soft: '0 8px 30px rgba(0, 0, 0, 0.08)',
    'md-elev-1': '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
    'md-dialog-3': '0 8px 12px rgba(0,0,0,0.3), 0 12px 16px rgba(0,0,0,0.15)',
    'md-bottomsheet-5': '0 12px 16px rgba(0,0,0,0.3), 0 16px 24px rgba(0,0,0,0.15)',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  touch: {
    min: '44px',
    input: '48px',
    cta: '56px',
  },
} as const;
