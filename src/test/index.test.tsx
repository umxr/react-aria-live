import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveRegionProvider, useAnnounce } from '../index.js';
import type { AnnounceOptions } from '../index.js';
import {
  clearMockAnnouncements,
  getAnnouncements,
  getAnnouncementsByPriority,
  getAnnouncementsWithPriority,
  getLastAnnouncement,
  hasAnnouncement,
} from './index.js';

type Call = [message: string, options?: AnnounceOptions];

function Announces({ calls }: { calls: Call[] }) {
  const announce = useAnnounce();
  return (
    <button onClick={() => calls.forEach((call) => announce(...call))}>
      Announce
    </button>
  );
}

function renderAndClick(...calls: Call[]) {
  const view = render(
    <LiveRegionProvider>
      <Announces calls={calls} />
    </LiveRegionProvider>,
  );
  fireEvent.click(screen.getByRole('button'));
  return view;
}

describe('test utilities', () => {
  beforeEach(() => {
    clearMockAnnouncements();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('records what a component announces', () => {
    renderAndClick(['Document saved']);

    expect(getAnnouncements()).toEqual(['Document saved']);
    expect(getLastAnnouncement()).toBe('Document saved');
    expect(hasAnnouncement('Document saved')).toBe(true);
    expect(hasAnnouncement('Document')).toBe(false);
  });

  it('records each message of one event, in order and with its priority', () => {
    renderAndClick(
      ['Item added'],
      ['Payment failed', { priority: 'assertive' }],
    );

    expect(getAnnouncements()).toEqual(['Item added', 'Payment failed']);
    expect(getAnnouncementsByPriority('polite')).toEqual(['Item added']);
    expect(getAnnouncementsByPriority('assertive')).toEqual(['Payment failed']);
    expect(getAnnouncementsWithPriority()).toMatchObject([
      { message: 'Item added', priority: 'polite' },
      { message: 'Payment failed', priority: 'assertive' },
    ]);
  });

  it('records a message once in StrictMode', () => {
    render(
      <StrictMode>
        <LiveRegionProvider>
          <Announces calls={[['Document saved']]} />
        </LiveRegionProvider>
      </StrictMode>,
    );
    fireEvent.click(screen.getByRole('button'));

    expect(getAnnouncements()).toEqual(['Document saved']);
  });

  it('does not record a message that the library drops', () => {
    renderAndClick(['Document saved'], ['Document saved'], ['   ']);

    expect(getAnnouncements()).toEqual(['Document saved']);
  });

  it('records a repeat after the dedup window, and a delayed message when it is announced', () => {
    vi.useFakeTimers();
    renderAndClick(['Document saved'], ['Auto-saved', { delay: 1000 }]);
    act(() => vi.advanceTimersByTime(500));
    fireEvent.click(screen.getByRole('button'));

    expect(getAnnouncements()).toEqual(['Document saved', 'Document saved']);

    act(() => vi.advanceTimersByTime(1000));
    expect(getLastAnnouncement()).toBe('Auto-saved');
  });

  it('forgets the messages of an earlier test after clearMockAnnouncements()', () => {
    renderAndClick(['Document saved']);
    clearMockAnnouncements();

    expect(getAnnouncements()).toEqual([]);
    expect(getLastAnnouncement()).toBeUndefined();
  });
});
