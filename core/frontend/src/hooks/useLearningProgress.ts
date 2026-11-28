import { useCallback, useMemo, useState } from 'react';

import type { LabMetadata } from '@/types';

import { readStorage, writeStorage } from './storage';

const PROGRESS_STORAGE_KEY = 'vvwa.learningProgress';
const ONBOARDING_STORAGE_KEY = 'vvwa.onboardingDismissed';

/** Public controller returned by `useLearningProgress`. */
export interface LearningProgressController {
  onboardingDismissed: boolean;
  markPassedVerify: (labId: string) => void;
  dismissOnboarding: () => void;
  /** First lab after `currentLabId` (wrapping around) that has not passed Test My Fix yet. */
  findNextRecommendedLab: (
    labs: readonly LabMetadata[],
    currentLabId: string | null,
  ) => LabMetadata | null;
}

type PassedMap = Readonly<Record<string, true>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Read the stored map. The `{ [labId]: { passedVerify: true } }` shape is kept so progress
 * saved by earlier versions (which also tracked checklist steps) still loads.
 */
function parsePassedMap(raw: string | null): PassedMap {
  if (!raw) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return {};
    }
    const result: Record<string, true> = {};
    for (const [labId, entry] of Object.entries(parsed)) {
      if (isRecord(entry) && entry.passedVerify === true) {
        result[labId] = true;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function serializePassedMap(passed: PassedMap): string {
  const stored: Record<string, { passedVerify: true }> = {};
  for (const labId of Object.keys(passed)) {
    stored[labId] = { passedVerify: true };
  }
  return JSON.stringify(stored);
}

/**
 * Track which labs passed Test My Fix and whether the onboarding banner was dismissed,
 * persisted safely in `localStorage`.
 *
 * @returns Passed-lab mutator, the onboarding flag, and the next-lab helper.
 */
export function useLearningProgress(): LearningProgressController {
  const [passed, setPassed] = useState<PassedMap>(() =>
    parsePassedMap(readStorage(PROGRESS_STORAGE_KEY)),
  );
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(
    () => readStorage(ONBOARDING_STORAGE_KEY) === 'true',
  );

  const markPassedVerify = useCallback((labId: string): void => {
    setPassed((prev) => {
      if (prev[labId]) {
        return prev;
      }
      const next: PassedMap = { ...prev, [labId]: true };
      writeStorage(PROGRESS_STORAGE_KEY, serializePassedMap(next));
      return next;
    });
  }, []);

  const dismissOnboarding = useCallback((): void => {
    setOnboardingDismissed(true);
    writeStorage(ONBOARDING_STORAGE_KEY, 'true');
  }, []);

  const findNextRecommendedLab = useCallback(
    (labs: readonly LabMetadata[], currentLabId: string | null): LabMetadata | null => {
      const currentIndex = currentLabId ? labs.findIndex((lab) => lab.id === currentLabId) : -1;
      const startIndex = currentIndex >= 0 ? currentIndex + 1 : 0;
      for (let offset = 0; offset < labs.length; offset += 1) {
        const candidate = labs[(startIndex + offset) % labs.length];
        if (candidate && passed[candidate.id] !== true) {
          return candidate;
        }
      }
      return null;
    },
    [passed],
  );

  return useMemo(
    () => ({
      onboardingDismissed,
      markPassedVerify,
      dismissOnboarding,
      findNextRecommendedLab,
    }),
    [onboardingDismissed, markPassedVerify, dismissOnboarding, findNextRecommendedLab],
  );
}
