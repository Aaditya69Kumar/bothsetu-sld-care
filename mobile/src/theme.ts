export const COLORS = {
  green: '#2D5A43',
  greenHover: '#234937',
  greenLight: '#EBF7EE',
  creamBtn: '#FAF3E8',
  creamBtnHover: '#F2E8DC',
  bgTop: '#FFFFFF',
  bgMid: '#F4F8EE',
  bgBottom: '#FAF5ED',
  card: '#FFFFFF',
  cardSoft: '#FAF7F2',
  border: '#EBF2EA',
  borderWarm: '#E5DDD0',
  borderInput: '#E4ECE1',
  text: '#1F2937',
  textSecondary: '#4A5D4F',
  muted: '#5C6E61',
  subtle: '#6B7280',
  terracotta: '#B85D43',
  amber: '#F59E0B',
  amberDark: '#9B7A2B',
  red: '#DC2626',
  redDark: '#B91C1C',
  redBg: '#FEF2F2',
  redBorder: '#FECACA',
  blue: '#2B7A9B',
  blueBg: '#E1F5FE',
  pink: '#9B2B5A',
  pinkBg: '#FCE4EC',
  yellowBg: '#FEF3C7',
  greenBar: '#16A34A',
  greenBadgeBg: '#F0FDF4',
  greenBadgeText: '#15803D',
  amberBadgeBg: '#FFFBEB',
  amberBadgeText: '#B45309',
};

export const LOCAL_ASSETS = {
  bodhSetuIcon: require('../assets/bodh_setu_icon.png'),
  heroInner: require('../assets/hero_inner.png'),
  heroBook: require('../assets/hero_book.png'),
  heroCard: require('../assets/hero_card.png'),
  aarav: require('../assets/aarav.png'),
  anaya: require('../assets/anaya.png'),
  priya: require('../assets/priya.png'),
};

export function resolveLocalAsset(url?: string | null) {
  if (!url) return LOCAL_ASSETS.aarav;
  if (url.includes('anaya')) return LOCAL_ASSETS.anaya;
  if (url.includes('priya')) return LOCAL_ASSETS.priya;
  return LOCAL_ASSETS.aarav;
}
