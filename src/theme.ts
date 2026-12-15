/**
 * Design tokens measured from the reference recording
 * (1080x1920, 30fps). Colours are sampled from the source frames.
 */
export const C = {
  bg0: '#07070A',
  bg1: '#0B0C11',
  panel: '#0E0F15',
  panelHi: '#131419',
  hair: 'rgba(255,255,255,0.07)',
  hair2: 'rgba(255,255,255,0.11)',
  white: '#FFFFFF',
  dim: '#8A8E98',
  faint: '#565B65',
  gold: '#EDB85F',
  goldHi: '#F7C978',
  goldDim: 'rgba(237,184,95,0.55)',
  red: '#FF3F34',
  redSoft: 'rgba(255,63,52,0.16)',
  green: '#00D48F',
  blue: '#4B7BFF',
  cream: '#F6E9CF',
};

export const F = {
  sans: '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Hiragino Sans GB","Noto Sans SC","Source Han Sans SC",sans-serif',
  num: '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif',
};

/** Composition is 1080x1920; layout measurements are in those pixels. */
export const L = {
  W: 1080,
  H: 1920,
  pad: 48,
  headerTop: 176,
  quoteTop: 292,
  chartTop: 540,
  chartBottom: 1046,
  tabTop: 1082,
  tabH: 56,
  yearRowTop: 1152,
  identityLabel: 1206,
  identityTop: 1238,
  ruleY: 1318,
  eventHead: 1342,
  eventTop: 1384,
  footerTop: 1826,
  footerH: 54,
};

export const stageNames = ['求学', '黄页', '阿里', '首富', '退隐', '归来'] as const;