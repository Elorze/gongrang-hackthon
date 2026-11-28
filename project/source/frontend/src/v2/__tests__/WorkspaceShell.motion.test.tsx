import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import i18n, { i18nReady } from '../../i18n';

beforeAll(async () => { await i18nReady; await i18n.changeLanguage('en'); });
beforeEach(() => { localStorage.removeItem('gongrang.background.paused'); });

test('a visible Pause/Play action controls the decorative backdrop without changing the workspace', () => {
  const { container } = render(<WorkspaceShell><main>Native community</main></WorkspaceShell>);
  const shell = container.querySelector('.v2-authenticated-shell') as HTMLElement;
  const pause = screen.getByRole('button', { name: 'Pause background' });
  expect(pause).not.toHaveAttribute('aria-pressed');
  fireEvent.click(pause);
  expect(shell.style.getPropertyValue('--mycelium-play')).toBe('paused');
  expect(screen.getByText('Native community')).toBeVisible();
  const play = screen.getByRole('button', { name: 'Play background' });
  expect(play).not.toHaveAttribute('aria-pressed');
  fireEvent.click(play);
  expect(shell.style.getPropertyValue('--mycelium-play')).toBe('running');
});
