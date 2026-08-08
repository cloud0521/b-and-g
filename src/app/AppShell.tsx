import type { ReactNode } from 'react';
import { ellynramilWedding } from '../data/weddings/ellyn-ramil';
import { AppProviders } from './providers';

export function AppShell({ children }: { children: ReactNode }) {
  return <AppProviders experience={ellynramilWedding}>{children}</AppProviders>;
}
