// The notebook has two looks: daylight (parchment, ink, leather) and lamplight
// (the same notebook read at night: dark wood, candle-warm ink on aged paper).
// Every color has the same NAME in both, so a component just says `colors.text`
// and gets whichever one is active.

const lightColors = {
  bg: '#F3E9D2',          // parchment page
  surface: '#FBF5E6',     // card / entry paper
  border: '#CDB891',      // aged paper edge
  text: '#2B2118',        // ink
  muted: '#4d3a2ad2',     // faded ink
  primary: '#7A4A2B',     // leather: button and tab FILLS
  accent: '#7A4A2B',      // leather as TEXT or ICON color on the page (lighter in dark mode)
  primaryDark: '#3E2616', // dark leather (dark cards, tab bar)
  tint: '#EADCBB',        // icon tile + tag background
  onDark: '#F6EBD3',      // text on dark leather
  onDarkMuted: '#C9B493', // quieter text on dark leather
  onDarkFaint: '#A8946F', // inactive tab labels and icons on dark leather
  sand: '#E9D5A8',        // milestone card (a bit golder so it stands out from the page)

  seal: '#8C2F2B',        // wax red, for special moments
  moss: '#4F6B4A',        // completed / growth
  gold: '#B8862B',        // stitching, icons, progress fill
  track: '#D9C7A0',       // empty part of a progress bar
  trackSoft: 'rgba(107, 91, 74, 0.25)',  // thinner, see-through progress track on paper
  dangerSoft: '#F0D9D0',  // soft red background for delete buttons

  // Things that used to be typed in by hand in each file
  iconTile: 'rgba(122, 74, 43, 0.12)',   // see-through brown behind quest icons
  divider: 'rgba(107, 91, 74, 0.55)',    // dashed lines on paper
  backdrop: 'rgba(30, 18, 10, 0.5)',     // dimming behind pop-ups and menus
  pageWash: 'rgba(243, 233, 210, 0.5)',  // lies over the parchment photo so text stays readable
  woodWash: 'rgba(25, 14, 8, 0.35)',     // lies over the wood photo behind the quest sign
  pinEdge: '#5A1D1A',                    // dark ring around the wax-red pins
};

export type Colors = typeof lightColors;

const darkColors: Colors = {
  bg: '#17110D',          // dark walnut
  surface: '#271E17',
  border: '#4B3B2B',
  text: '#EFE3CB',        // candle-warm cream
  muted: '#B9A98C',
  primary: '#8A5330',     // fills keep enough contrast with cream text on top
  accent: '#D9A66E',      // leather, lifted so it reads as text on a dark page
  primaryDark: '#0F0A07', // darkest leather
  tint: '#35271C',
  onDark: '#F6EBD3',      // same cream on leather in both modes
  onDarkMuted: '#C9B493',
  onDarkFaint: '#8E7B5C',
  sand: '#3A2D1E',

  seal: '#C9564E',        // wax red, lifted so it reads on dark
  moss: '#7FA676',
  gold: '#B8862B',        // same as day: the calm quest room borrows it
  track: '#3D3125',
  trackSoft: 'rgba(201, 180, 147, 0.22)',
  dangerSoft: '#3A1F1B',

  iconTile: 'rgba(217, 166, 110, 0.14)',
  divider: 'rgba(201, 180, 147, 0.35)',
  backdrop: 'rgba(0, 0, 0, 0.62)',
  pageWash: 'rgba(14, 9, 6, 0.82)',
  woodWash: 'rgba(8, 4, 2, 0.6)',
  pinEdge: '#5A1D1A',
};

// The calm quests (Breathing Space and friends) are their own dark, candle-lit
// room in BOTH modes, so they keep the original palette exactly as designed.
const calmColors: Colors = lightColors;

export { lightColors, darkColors, calmColors };

// Mood 0 to 10: dusk blue → lantern gold. Use moodColors[number].
export const moodColors = [
  '#3F4F6B', '#4A5E7A', '#5B7089', '#6E8296', '#8A9AA0', '#A8A99A',
  '#C2B27E', '#D1B25E', '#D9AC45', '#DEA82F', '#E0A526',
];

export const fonts = {
  serif: 'Lora_500Medium',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansBold: 'Inter_600SemiBold',

  heading: 'IMFellEnglish_400Regular',
  handwriting: 'Caveat_400Regular',
  handwritingBold: 'Caveat_700Bold',
};
