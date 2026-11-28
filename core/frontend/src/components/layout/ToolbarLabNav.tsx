import type { JSX } from 'react';
import { BookOpen } from 'lucide-react';

import { UI_LABELS } from '@/lib';
import type { LabMetadata } from '@/types';

import { Tooltip } from '../ui';

interface ToolbarLabNavProps {
  labs: readonly LabMetadata[];
  selectedLabId: string;
  onSelectLab: (labId: string) => void;
  onOpenGlossary?: () => void;
}

/**
 * Render the lab dropdown selector paired with the Security Glossary button.
 *
 * @param props - Available labs, active selection, and callbacks.
 * @returns Rendered navigation controls for the left side of TopControlBar.
 */
export function ToolbarLabNav({
  labs,
  selectedLabId,
  onSelectLab,
  onOpenGlossary,
}: ToolbarLabNavProps): JSX.Element {
  return (
    <>
      <label className="sr-only" htmlFor="vvwa-lab-selector">
        Chọn bài lab
      </label>
      <select
        id="vvwa-lab-selector"
        aria-label="Chọn bài lab"
        disabled={labs.length === 0}
        value={selectedLabId}
        onChange={(event) => onSelectLab(event.target.value)}
        className="min-w-40 max-w-[190px] truncate rounded-large border border-input bg-input px-2.5 py-1.5 text-sm font-medium text-default focus:border-focused focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 xl:max-w-[240px] 2xl:max-w-xs"
      >
        {labs.length === 0 ? (
          <option value="">Chưa có bài lab trong labs/</option>
        ) : (
          labs.map((lab) => (
            <option key={lab.id} value={lab.id}>
              {lab.title}
            </option>
          ))
        )}
      </select>

      {onOpenGlossary && (
        <Tooltip tip={UI_LABELS.glossary.tip} align="start">
          <button
            type="button"
            onClick={onOpenGlossary}
            aria-label={UI_LABELS.glossary.text}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-large border border-default bg-surface-raised px-2.5 py-1.5 text-xs font-medium text-subtle hover:bg-neutral-subtle-hovered"
          >
            <BookOpen className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            <span className="hidden 2xl:inline">{UI_LABELS.glossary.text}</span>
          </button>
        </Tooltip>
      )}
    </>
  );
}
