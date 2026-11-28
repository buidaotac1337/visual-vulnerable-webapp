import type { JSX } from 'react';

import type { LabWorkspaceController, LearningProgressController } from '@/hooks';

import { GlossaryModal } from '../guide';
import { VerifyModal } from '../verify';

/** Props for the root modal host bundling the Verify and Security Glossary dialogs. */
export interface WorkspaceModalsProps {
  ws: LabWorkspaceController;
  progress: LearningProgressController;
  hasFrontendTests: boolean;
  isGlossaryOpen: boolean;
  glossaryTermId: string | null;
  onOpenDiff: () => void;
  onCloseGlossary: () => void;
}

/**
 * Render the native `<dialog>` overlays owned by the workspace shell:
 * Test My Fix verification and the Beginner Security Glossary.
 *
 * @param props - Workspace/progress controllers and dialog open/close handlers.
 * @returns Fragment mounting all workspace dialogs.
 */
export function WorkspaceModals({
  ws,
  progress,
  hasFrontendTests,
  isGlossaryOpen,
  glossaryTermId,
  onOpenDiff,
  onCloseGlossary,
}: WorkspaceModalsProps): JSX.Element {
  const selectedId = ws.selectedLab?.id ?? null;
  const nextLab = progress.findNextRecommendedLab(ws.labs, selectedId);

  return (
    <>
      <VerifyModal
        isOpen={ws.isVerifyModalOpen}
        labId={ws.selectedLab?.id}
        labTitle={ws.selectedLab?.title ?? ''}
        hasFrontendTests={hasFrontendTests}
        mode={ws.mode}
        isLoading={ws.isVerifying}
        result={ws.verifyResult}
        error={ws.verifyError}
        onRerun={() => {
          void ws.handleVerify();
        }}
        onClose={ws.closeVerifyModal}
        onOpenDiff={onOpenDiff}
        onNextLab={nextLab ? () => ws.selectLab(nextLab.id) : undefined}
        nextLabTitle={nextLab?.title ?? null}
      />

      <GlossaryModal
        isOpen={isGlossaryOpen}
        initialTermId={glossaryTermId}
        onClose={onCloseGlossary}
      />
    </>
  );
}
