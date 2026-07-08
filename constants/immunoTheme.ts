// constants/immunoTheme.ts
export const lightTheme = {
  bg: '#f7f4ec', card: '#ffffff', card2: '#fbf9f3', line: '#e7e1d3', lineSoft: '#eee9dd',
  ink: '#16211f', inkSoft: '#4a5854', inkFaint: '#727f7a',
  teal: '#0c8f7f', tealBright: '#14b8a6', tealWash: '#e2f3ef', tealLine: '#cfeae3',
  sage: '#5f9a6f', gold: '#c9902f', goldDot: '#e0a83e', goldWash: '#fbeecb', goldLine: '#f0dfb4',
  terra: '#c96f42', terraWash: '#fbeee6', terraLine: '#f0d5c4',
};
export const darkTheme = {
  bg: '#0e1413', card: '#161e1d', card2: '#1b2524', line: '#26302e', lineSoft: '#1f2827',
  ink: '#eef3f1', inkSoft: '#a6b6b1', inkFaint: '#7c8d88',
  teal: '#46e0c8', tealBright: '#46e0c8', tealWash: 'rgba(70,224,200,0.1)', tealLine: 'rgba(70,224,200,0.2)',
  sage: '#9ad6a6', gold: '#e8c87d', goldDot: '#e8c87d', goldWash: 'rgba(232,200,125,0.1)', goldLine: 'rgba(232,200,125,0.24)',
  terra: '#e8a07d', terraWash: 'rgba(232,160,125,0.09)', terraLine: 'rgba(232,160,125,0.28)',
};
export type Theme = typeof lightTheme;
export const type = { heroState: 44, h1: 27, cardValue: 17, body: 14, bodyLg: 14.5, label: 12, labelSm: 11, caption: 10.5 };
export const radius = { card: 22, cardLg: 26, button: 16, chip: 13, pill: 999 };
export const space = { screenX: 22, section: 22 };
