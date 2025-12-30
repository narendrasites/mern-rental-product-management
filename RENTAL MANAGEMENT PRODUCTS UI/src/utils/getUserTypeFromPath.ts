// lib/utils/getUserTypeFromPath.ts
export type PanelType = 'admin' | 'client' | 'tester';

export const getUserTypeFromPath = (): PanelType | undefined => {
  if (typeof window === 'undefined') return undefined;

  const path = window.location.pathname;
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/client')) return 'client';
  if (path.startsWith('/tester')) return 'tester';

  return undefined;
};
