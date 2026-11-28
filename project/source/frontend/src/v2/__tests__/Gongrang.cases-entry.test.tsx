import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import V2YourTeamPage from '../components/V2YourTeamPage';
import i18n, { i18nReady } from '../../i18n';
jest.mock('axios');
jest.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 'fixture-member', role: 'user' } }) }));
beforeAll(async () => { await i18nReady; await i18n.changeLanguage('zh-CN'); });
test('historical capabilities are reachable from the native Agent roster without pretending to be connected seats', async () => {
  (axios.get as jest.Mock).mockResolvedValue({ data: [] });
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><V2YourTeamPage /></MemoryRouter>);
  expect(screen.getByRole('link', { name: '能力与案例' })).toHaveAttribute('href', '/v2/agents/cases');
  expect(screen.getByText(/历史试用/)).toBeVisible();
  expect(screen.queryByText('Stanley')).toBeNull();
});
