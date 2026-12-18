import { usePersonalization } from '@/context/Personalization';
export function useColorScheme() { return usePersonalization().scheme as 'light' | 'dark'; }
