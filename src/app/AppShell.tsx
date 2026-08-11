import type { ReactNode } from 'react';
import { EllynRamilWedding } from '../data/weddings/ellyn-ramil';
import { AppProviders } from './providers';

export function AppShell({ children }: { children: ReactNode }) {
  return <AppProviders experience={EllynRamilWedding}>{children}</AppProviders>;
}
