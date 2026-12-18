import { tokens } from '@/context/Personalization';
const convert = (p: typeof tokens.light) => ({ text: p.text, background: p.background, tint: p.accent, icon: p.muted, tabIconDefault: p.muted, tabIconSelected: p.accent });
export const Colors = { light: convert(tokens.light), dark: convert(tokens.dark) };
