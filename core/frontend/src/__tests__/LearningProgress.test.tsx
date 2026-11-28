import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { WelcomeBanner } from '@/components';
import { useLearningProgress } from '@/hooks';
import type { LabMetadata } from '@/types';

const SAMPLE_LABS: readonly LabMetadata[] = [
  {
    id: '01-sql-injection',
    title: 'SQL Injection',
    category: 'Injection',
    difficulty: 'Cơ bản',
    summary: 'Khai thác ghép chuỗi SQL và sửa bằng parameterized query.',
    safetyPattern: 'Parameterized query',
    samplePayloads: [],
    verifyTests: [],
  },
  {
    id: '02-stored-xss',
    title: 'Stored XSS',
    category: 'XSS',
    difficulty: 'Cơ bản',
    summary: 'Chèn script vào đánh giá sản phẩm và vá bằng JSX escaping.',
    safetyPattern: 'React auto-escaping',
    samplePayloads: [],
    verifyTests: [],
  },
  {
    id: '07-file-upload',
    title: 'Unrestricted File Upload',
    category: 'File Security',
    difficulty: 'Trung bình',
    summary: 'Tải tệp nguy hiểm lên server và kiểm tra định dạng an toàn.',
    safetyPattern: 'MIME & extension allowlist',
    samplePayloads: [],
    verifyTests: [],
  },
];

describe('useLearningProgress', () => {
  beforeEach(() => window.localStorage.clear());

  it('persists passed labs and the onboarding flag across reloads', () => {
    const { result } = renderHook(() => useLearningProgress());
    expect(result.current.onboardingDismissed).toBe(false);

    act(() => result.current.markPassedVerify('02-stored-xss'));
    act(() => result.current.dismissOnboarding());
    expect(window.localStorage.getItem('vvwa.onboardingDismissed')).toBe('true');

    const reloaded = renderHook(() => useLearningProgress());
    expect(reloaded.result.current.onboardingDismissed).toBe(true);
    expect(
      reloaded.result.current.findNextRecommendedLab(SAMPLE_LABS, '01-sql-injection')?.id,
    ).toBe('07-file-upload');
  });

  it('still reads progress saved with the old 4-step checklist shape', () => {
    window.localStorage.setItem(
      'vvwa.learningProgress',
      JSON.stringify({
        '01-sql-injection': { exploredVulnerable: true, viewedDiff: true, passedVerify: false },
        '02-stored-xss': { exploredVulnerable: true, comparedSecure: true, passedVerify: true },
      }),
    );
    const { result } = renderHook(() => useLearningProgress());
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '01-sql-injection')?.id).toBe(
      '07-file-upload',
    );
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '07-file-upload')?.id).toBe(
      '01-sql-injection',
    );
  });

  it('falls back cleanly when localStorage contains corrupted JSON', () => {
    for (const raw of ['{not-valid-json', '["unexpected-array"]']) {
      window.localStorage.setItem('vvwa.learningProgress', raw);
      const { result } = renderHook(() => useLearningProgress());
      expect(result.current.findNextRecommendedLab(SAMPLE_LABS, null)?.id).toBe('01-sql-injection');
    }
  });

  it('recommends the next unpassed lab after currentLabId and wraps around', () => {
    const { result } = renderHook(() => useLearningProgress());
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '01-sql-injection')?.id).toBe(
      '02-stored-xss',
    );

    act(() => result.current.markPassedVerify('02-stored-xss'));
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '01-sql-injection')?.id).toBe(
      '07-file-upload',
    );

    act(() => result.current.markPassedVerify('07-file-upload'));
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '02-stored-xss')?.id).toBe(
      '01-sql-injection',
    );

    act(() => result.current.markPassedVerify('01-sql-injection'));
    expect(result.current.findNextRecommendedLab(SAMPLE_LABS, '01-sql-injection')).toBeNull();
    expect(result.current.findNextRecommendedLab([], null)).toBeNull();
  });
});

describe('WelcomeBanner', () => {
  it('renders when visible, triggers both actions, and returns null when hidden', () => {
    const onOpenGlossary = vi.fn();
    const onDismiss = vi.fn();

    const { rerender } = render(
      <WelcomeBanner isVisible={false} onOpenGlossary={onOpenGlossary} onDismiss={onDismiss} />,
    );
    expect(screen.queryByRole('region', { name: 'Hướng dẫn làm quen VVWA' })).toBeNull();

    rerender(<WelcomeBanner isVisible onOpenGlossary={onOpenGlossary} onDismiss={onDismiss} />);
    expect(screen.getByRole('region', { name: 'Hướng dẫn làm quen VVWA' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mở từ điển bảo mật' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đã hiểu, ẩn hướng dẫn' }));

    expect(onOpenGlossary).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
