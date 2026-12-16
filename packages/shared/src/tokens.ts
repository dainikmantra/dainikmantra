export const BRAND = {
  name: 'DainikMantra',
  hindiName: 'दैनिक मंत्र',
  tagline: 'हर दिन, हर मंत्र, हर आस्था।',
  colors: {
    primary: '#E58A24',       // Saffron
    primaryHover: '#C97316',
    secondary: '#762C24',     // Deep Maroon
    background: '#FFF9F0',    // Warm Cream
    backgroundSoft: '#F6EDE0',
    accent: '#D4A84F',        // Golden
    accentSoft: '#F8ECCD',
    text: '#35251F',          // Dark Brown
    textMuted: '#6B5248',
    card: '#FFFFFF',          // White
    border: '#EADBC8',
    success: '#2E7D32',
    warning: '#B26A00',
    error: '#B3261E',
  },
  typography: {
    devanagariSerif: "'Noto Serif Devanagari', Georgia, serif",
    devanagariSans: "'Noto Sans Devanagari', system-ui, sans-serif",
    displaySerif: "'Cormorant Garamond', 'Noto Serif Devanagari', Georgia, serif",
    bodySans: "'Inter', 'Noto Sans Devanagari', system-ui, sans-serif",
  },
  jaapPresets: [11, 21, 51, 108] as const,
} as const;
