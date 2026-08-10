import type { ReactNode } from 'react';
import { johnKayeWedding } from '../data/weddings/ellyn-ramil';
import { AppProviders } from './providers';

export function AppShell({ children }: { children: ReactNode }) {
  return <AppProviders experience={johnKayeWedding}>{children}</AppProviders>;
}
