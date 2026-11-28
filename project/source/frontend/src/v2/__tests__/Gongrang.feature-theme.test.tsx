import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import V2FeaturePage from '../components/V2FeaturePage';
import { useTheme } from '@mui/material/styles';
import { i18nReady } from '../../i18n';
jest.mock('../components/V2NavRail', () => () => <nav />);
jest.mock('../components/V2MobileTabs', () => () => <nav />);
jest.mock('../hooks/useV2PodAttention', () => ({ useV2PodAttention: () => ({ count: 0 }) }));
jest.mock('../hooks/useV2ResolvedDark', () => ({ useV2ResolvedDark: () => false }));
const ThemeReadback = () => { const theme = useTheme(); return <output>{theme.palette.primary.main}</output>; };
beforeAll(async () => { await i18nReady; });
test('legacy native feature controls receive the same green brand as the workspace, not cobalt', () => {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><V2FeaturePage title="Settings"><ThemeReadback /></V2FeaturePage></MemoryRouter>);
  expect(screen.getByText('#216044')).toBeVisible();
});
test.each([true, false])('native artifact navigation is not rewritten into a workspace route (download=%s)', download => {
  let intercepted: boolean | undefined;
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><V2FeaturePage title="Case"><a href="/api/community/cases/assets/hypit-guava-15s.mp4" download={download ? 'hypit-guava-15s.mp4' : undefined} onClick={event => { intercepted = event.defaultPrevented; event.preventDefault(); }}>Original artifact</a></V2FeaturePage></MemoryRouter>);
  fireEvent.click(screen.getByRole('link', { name: 'Original artifact' }));
  expect(intercepted).toBe(false);
});
