import type { ReactNode } from 'react';
import { ExperienceStateProvider } from '../contexts/ExperienceStateContext';
import { WeddingExperienceProvider } from '../contexts/WeddingExperienceContext';
import type { WeddingExperience } from '../types/wedding';

export function AppProviders({ experience, children }: { experience: WeddingExperience; children: ReactNode }) {
  return (
    <WeddingExperienceProvider experience={experience}>
      <ExperienceStateProvider>{children}</ExperienceStateProvider>
    </WeddingExperienceProvider>
  );
}
