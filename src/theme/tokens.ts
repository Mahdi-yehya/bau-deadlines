// The whole look of noodle lives in this file. Change it here and every screen follows.
// Brand: four colours only (Ink, Paper, Noodle, Deadline). Every other value below is
// a tint mixed from Ink and Paper, or a lighter Deadline for dark mode, checked for 4.5:1 contrast.

export const brand = {
  ink: '#17151C',
  paper: '#FBF6EA',
  noodle: '#FFC43D',
  deadline: '#2F5BFF',
} as const;

export type Colors = {
  background: string;
  surface: string; // cards
  text: string;
  textMuted: string; // secondary text, 6:1 or better
  line: string; // card borders and dividers
  skeleton: string;
  accent: string; // Deadline: only the most urgent thing and the main button
  onAccent: string; // text on the accent button
  brand: string; // Noodle yellow: icon, highlights, big surfaces
  onBrand: string;
  chipActive: string;
  onChipActive: string;
};

export const lightColors: Colors = {
  background: brand.paper,
  surface: '#FFFFFF',
  text: brand.ink,
  textMuted: '#605D5E', // 6.0:1 on paper
  line: brand.ink,
  skeleton: '#E9E4DA',
  accent: brand.deadline, // 4.8:1 on paper, 5.2:1 on white
  onAccent: '#FFFFFF', // 5.2:1 on deadline blue
  brand: brand.noodle,
  onBrand: brand.ink, // 11.4:1
  chipActive: brand.ink,
  onChipActive: brand.paper,
};

export const darkColors: Colors = {
  background: brand.ink,
  surface: '#252328',
  text: brand.paper,
  textMuted: '#B2AEA8', // 7.0:1 on dark cards
  line: '#494749',
  skeleton: '#2E2C31',
  accent: '#6586FF', // Deadline, lightened: 4.8:1 on cards, 5.5:1 on ink
  onAccent: brand.ink, // 5.5:1
  brand: brand.noodle,
  onBrand: brand.ink,
  chipActive: brand.paper,
  onChipActive: brand.ink,
};

// Font family names as loaded in src/app/_layout.tsx.
export const fonts = {
  display: 'Unbounded_900Black', // screen titles, the next deadline
  heading: 'Unbounded_800ExtraBold', // card titles
  body: 'ReadexPro_400Regular',
  bodyMedium: 'ReadexPro_500Medium',
  bodySemi: 'ReadexPro_600SemiBold',
  bodyBold: 'ReadexPro_700Bold',
} as const;

// Size hierarchy: the next deadline is always the biggest thing on screen.
export const type = {
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -1.5 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -1 },
  section: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.5 },
  cardHero: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 27, letterSpacing: -0.3 },
  card: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21 },
  lead: { fontFamily: fonts.bodyMedium, fontSize: 18, lineHeight: 25 },
  label: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17, letterSpacing: 0.4 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 20 },
} as const;

export type TypeVariant = keyof typeof type;

export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { card: 20, chip: 999, button: 999, tile: 16 } as const;

export const border = { card: 2 } as const;

// Big tap targets: nothing tappable is smaller than this.
export const minTap = 48;

export const motion = {
  fast: 150,
  base: 220,
  enter: 320,
  stagger: 45, // delay between list items appearing
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
} as const;
